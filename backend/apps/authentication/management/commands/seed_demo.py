"""
NEXORA — Commande de seed pour données de démonstration TFE
Usage : python manage.py seed_demo [--flush]
"""
import uuid
from datetime import date, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.authentication.models import User, UserRole, KYCStatus
from apps.investments.models import (
    Investment, InvestmentStatus,
    Transaction, TransactionType, TransactionStatus,
)
from apps.messaging.models import Conversation, Message
from apps.notifications.models import Notification, NotificationType
from apps.projects.models import (
    Project, ProjectStatus, ProjectSector,
    Tier, ProjectUpdate,
)


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _ok(label):
    return f"\033[92m  ✓  {label}\033[0m"

def _skip(label):
    return f"\033[93m  ~  {label} (déjà existant)\033[0m"

def _header(label):
    return f"\n\033[1;94m{'═' * 60}\n  {label}\n{'═' * 60}\033[0m"


class Command(BaseCommand):
    help = "Peuple la BDD avec des données de démonstration réalistes pour le TFE."

    def add_arguments(self, parser):
        parser.add_argument(
            '--flush',
            action='store_true',
            help='Supprime toutes les données existantes avant de seeder.',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options['flush']:
            self.stdout.write("\033[91m⚠ Suppression des données existantes...\033[0m")
            Notification.objects.all().delete()
            Message.objects.all().delete()
            Conversation.objects.all().delete()
            Transaction.objects.all().delete()
            Investment.objects.all().delete()
            ProjectUpdate.objects.all().delete()
            Tier.objects.all().delete()
            Project.objects.all().delete()
            User.objects.filter(is_superuser=False).delete()
            self.stdout.write("\033[91m  Données supprimées.\033[0m")

        # ══════════════════════════════════════════════════════════
        # 1. UTILISATEURS
        # ══════════════════════════════════════════════════════════
        self.stdout.write(_header("1 — Création des Utilisateurs"))

        users = {}

        user_defs = [
            # (email, password, first, last, role, bio, city, country)
            (
                'admin@nexora.com', 'AdminNexora2025!',
                'Admin', 'Nexora', UserRole.ADMIN,
                'Administrateur de la plateforme Nexora.',
                'Paris', 'France',
            ),
            (
                'marc.lefebvre@startup.com', 'Porteur2025!',
                'Marc', 'Lefebvre', UserRole.PORTEUR,
                'Fondateur SaaS passionné par la disruption fintech et les marchés africains.',
                'Lyon', 'France',
            ),
            (
                'amina.diallo@ecotech.com', 'Porteur2025!',
                'Amina', 'Diallo', UserRole.PORTEUR,
                'CEO GreenTech & HealthTech. 10 ans d\'expérience en innovation sociale.',
                'Dakar', 'Sénégal',
            ),
            (
                'jean.kofi@agridigital.com', 'Porteur2025!',
                'Jean', 'Kofi', UserRole.PORTEUR,
                'Fondateur AgriTech. Digitalisation des filières agricoles d\'Afrique de l\'Ouest.',
                'Abidjan', 'Côte d\'Ivoire',
            ),
            (
                'jean.dupont@invest.com', 'Invest2025!',
                'Jean', 'Dupont', UserRole.INVESTISSEUR,
                'Angel investor. Portfolio de 45 600€ sur Nexora. Focus impact & tech.',
                'Paris', 'France',
            ),
            (
                'sophie.martin@ventures.com', 'Invest2025!',
                'Sophie', 'Martin', UserRole.INVESTISSEUR,
                'Venture partner indépendante. Spécialiste santé numérique & greentech.',
                'Bordeaux', 'France',
            ),
            (
                'pierre.blanc@family.com', 'Invest2025!',
                'Pierre', 'Blanc', UserRole.INVESTISSEUR,
                'Family office. Investisseur patient sur projets à impact longue durée.',
                'Genève', 'Suisse',
            ),
            (
                'fatou.sow@diaspora.com', 'Invest2025!',
                'Fatou', 'Sow', UserRole.INVESTISSEUR,
                'Diaspora investisseur. Support des entrepreneurs africains.',
                'Montréal', 'Canada',
            ),
        ]

        for email, pwd, first, last, role, bio, city, country in user_defs:
            if User.objects.filter(email=email).exists():
                u = User.objects.get(email=email)
                self.stdout.write(_skip(f"{first} {last} <{email}>"))
            else:
                extra = {}
                if role == UserRole.ADMIN:
                    extra = {'is_staff': True, 'is_superuser': True}

                u = User.objects.create_user(
                    email=email,
                    password=pwd,
                    first_name=first,
                    last_name=last,
                    role=role,
                    bio=bio,
                    city=city,
                    country=country,
                    is_active=True,
                    email_verified=True,
                    email_verified_at=timezone.now(),
                    kyc_status=KYCStatus.APPROVED,
                    **extra,
                )
                self.stdout.write(_ok(f"{first} {last} <{email}> [{role}]"))
            users[email] = u

        # Raccourcis
        admin    = users['admin@nexora.com']
        marc     = users['marc.lefebvre@startup.com']
        amina    = users['amina.diallo@ecotech.com']
        jean_k   = users['jean.kofi@agridigital.com']
        jean_d   = users['jean.dupont@invest.com']
        sophie   = users['sophie.martin@ventures.com']
        pierre   = users['pierre.blanc@family.com']
        fatou    = users['fatou.sow@diaspora.com']

        # ══════════════════════════════════════════════════════════
        # 2. PROJETS + PALIERS + MISES À JOUR
        # ══════════════════════════════════════════════════════════
        self.stdout.write(_header("2 — Création des Projets"))

        today = date.today()
        projects = {}

        project_defs = [
            {
                'key': 'ecosolar',
                'owner': marc,
                'title': 'EcoSolar Tech',
                'description_short': (
                    'Solutions de panneaux solaires modulaires et abordables pour les ménages '
                    'africains et européens. ROI garanti en 4 ans.'
                ),
                'description_long': (
                    '## EcoSolar Tech — La Révolution Solaire Accessible\n\n'
                    'EcoSolar Tech développe des kits solaires plug-and-play de 2e génération, '
                    'installables sans technicien, connectés via IoT pour un monitoring en temps réel. '
                    'Notre technologie brevetée réduit les coûts d\'installation de 60%.\n\n'
                    '### Marché cible\n'
                    '- 600M d\'Africains sans accès fiable à l\'électricité\n'
                    '- Ménages européens souhaitant réduire leur facture énergétique\n\n'
                    '### Traction\n'
                    '- 1 200 unités déployées au Sénégal et en Côte d\'Ivoire\n'
                    '- Partenariat signé avec 3 distributeurs régionaux\n'
                    '- MRR : 45 000€/mois'
                ),
                'sector': ProjectSector.GREENTECH,
                'status': ProjectStatus.APPROVED,
                'target_amount': Decimal('500000.00'),
                'raised_amount': Decimal('390000.00'),
                'start_date': today - timedelta(days=48),
                'end_date': today + timedelta(days=12),
                'cover_image': 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800',
                'tiers': [
                    {'title': 'Soutien Solaire', 'amount': Decimal('100.00'),
                     'description': 'Accès early-bird à nos rapports d\'impact trimestriels.',
                     'perks': ['Rapport impact', 'Newsletter exclusive']},
                    {'title': 'Investisseur Impact', 'amount': Decimal('500.00'),
                     'description': 'Invitation à nos webinaires trimestriels + rapport détaillé.',
                     'perks': ['Rapport impact', 'Webinaire trimestriel', 'Certificat investisseur']},
                    {'title': 'Partenaire Stratégique', 'amount': Decimal('2000.00'),
                     'description': 'Visite terrain, accès aux données IoT et tableau de bord dédié.',
                     'perks': ['Visite terrain', 'Dashboard IoT', 'Co-marketing', 'Mention partenaire']},
                ],
                'updates': [
                    ('Lancement officiel de la campagne !',
                     'Nous sommes ravis d\'ouvrir notre campagne de financement participatif. '
                     'Notre objectif : 500 000€ pour déployer 5 000 nouveaux kits d\'ici fin 2025.'),
                    ('50% atteints en 3 semaines !',
                     'Grâce à votre soutien exceptionnel, nous avons dépassé la moitié de notre '
                     'objectif en seulement 21 jours. Merci à nos 78 premiers investisseurs !'),
                    ('Nouveau partenariat avec SunDistrib Africa',
                     'Nous venons de signer un accord de distribution exclusif avec SunDistrib Africa, '
                     'le leader de la distribution de matériel solaire en Afrique de l\'Ouest.'),
                ],
            },
            {
                'key': 'agridigital',
                'owner': jean_k,
                'title': 'AgriDigital Africa',
                'description_short': (
                    'Plateforme SaaS de digitalisation des coopératives agricoles africaines. '
                    'Gestion des stocks, des ventes et du microcrédit en 1 clic.'
                ),
                'description_long': (
                    '## AgriDigital Africa — Le Futur de l\'Agriculture Connectée\n\n'
                    'AgriDigital Africa propose une suite logicielle complète pour digitaliser '
                    'les 200 000+ coopératives agricoles d\'Afrique subsaharienne.\n\n'
                    '### Problème résolu\n'
                    'Les pertes post-récolte représentent 40% de la production faute d\'information '
                    'en temps réel sur les marchés et la logistique.\n\n'
                    '### Notre solution\n'
                    '- App mobile offline-first (fonctionne sans connexion)\n'
                    '- Intégration des prix de marché en temps réel\n'
                    '- Module de microcrédit via Mobile Money\n\n'
                    '### Métriques clés\n'
                    '- 320 coopératives pilotes dans 4 pays\n'
                    '- Taux de réétention : 87%\n'
                    '- ARR : 120 000€'
                ),
                'sector': ProjectSector.AGRITECH,
                'status': ProjectStatus.APPROVED,
                'target_amount': Decimal('200000.00'),
                'raised_amount': Decimal('90000.00'),
                'start_date': today - timedelta(days=32),
                'end_date': today + timedelta(days=28),
                'cover_image': 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800',
                'tiers': [
                    {'title': 'Pionnier Digital', 'amount': Decimal('50.00'),
                     'description': 'Accès à notre newsletter et aux rapports de traction.',
                     'perks': ['Rapport mensuel', 'Accès communauté Discord']},
                    {'title': 'Co-Bâtisseur', 'amount': Decimal('300.00'),
                     'description': 'Accès beta à l\'app + appel trimestriel avec les fondateurs.',
                     'perks': ['Accès beta app', 'Call fondateurs', 'Mention dans les crédits']},
                ],
                'updates': [
                    ('Lancement campagne AgriDigital',
                     'Notre campagne est officiellement lancée ! 89 investisseurs nous ont déjà fait '
                     'confiance pour notre vision de l\'agriculture connectée en Afrique.'),
                    ('Intégration Orange Money validée',
                     'Notre module de paiement est désormais intégré avec Orange Money, MTN Mobile Money '
                     'et Wave. Cela représente un accès direct à 120M d\'utilisateurs.'),
                ],
            },
            {
                'key': 'medconnect',
                'owner': amina,
                'title': 'MedConnect',
                'description_short': (
                    'Télémédecine et dossier médical partagé pour les pays en développement. '
                    'Connectez patients, médecins et hôpitaux en un seul écosystème.'
                ),
                'description_long': (
                    '## MedConnect — Démocratiser l\'Accès aux Soins\n\n'
                    'MedConnect est une plateforme de télémédecine B2B2C qui connecte patients, '
                    'médecins et établissements de santé dans les zones sous-médicalisées.\n\n'
                    '### Impact\n'
                    '- 800M de personnes n\'ont pas accès à un médecin à moins de 50km\n'
                    '- MedConnect réduit ce délai à 0 grâce aux consultations vidéo\n\n'
                    '### Validation marché\n'
                    '- 12 hôpitaux partenaires au Sénégal et au Maroc\n'
                    '- 45 000 consultations réalisées en 18 mois\n'
                    '- Taux de satisfaction : 94%\n\n'
                    '### Utilisation des fonds\n'
                    '- 40% : Développement R&D (IA diagnostic)\n'
                    '- 35% : Expansion géographique (Maroc, Tunisie, Côte d\'Ivoire)\n'
                    '- 25% : Marketing & acquisition'
                ),
                'sector': ProjectSector.SANTE,
                'status': ProjectStatus.APPROVED,
                'target_amount': Decimal('300000.00'),
                'raised_amount': Decimal('276000.00'),
                'start_date': today - timedelta(days=55),
                'end_date': today + timedelta(days=5),
                'cover_image': 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
                'tiers': [
                    {'title': 'Santé Solidaire', 'amount': Decimal('150.00'),
                     'description': 'Newsletter impact + rapport annuel de santé.',
                     'perks': ['Rapport annuel', 'Badge supporter']},
                    {'title': 'Partenaire Santé', 'amount': Decimal('500.00'),
                     'description': 'Accès early aux nouvelles fonctionnalités + webinaire médical.',
                     'perks': ['Accès early features', 'Webinaire médical trimestriel']},
                    {'title': 'Investisseur Impact', 'amount': Decimal('1500.00'),
                     'description': 'Dashboard investisseur personnalisé + appel mensuel avec Amina.',
                     'perks': ['Dashboard dédié', 'Call mensuel CEO', 'Co-marketing']},
                    {'title': 'Partenaire Stratégique', 'amount': Decimal('5000.00'),
                     'description': 'Siège au comité consultatif + visit des hôpitaux partenaires.',
                     'max_investors': 10,
                     'perks': ['Comité consultatif', 'Visite terrain', 'Equity note future']},
                ],
                'updates': [],
            },
            {
                'key': 'fintech',
                'owner': marc,
                'title': 'FinTech Académie',
                'description_short': (
                    'Première académie en ligne de formation aux métiers de la Fintech en Afrique. '
                    'Certifications reconnues par les banques centrales.'
                ),
                'description_long': (
                    '## FinTech Académie — Formez la Prochaine Génération\n\n'
                    'La FinTech Académie propose des formations certifiantes aux métiers de la finance '
                    'numérique : crypto-actifs, paiements mobiles, régulation fintech, data finance.\n\n'
                    '### Programme\n'
                    '- 8 modules de 6h chacun\n'
                    '- Formateurs praticiens (ex-Stripe, ex-Flutterwave, ex-Wave)\n'
                    '- Certification reconnue par la BCEAO et l\'ACPR\n\n'
                    '### Traction\n'
                    '- 2 400 inscrits sur liste d\'attente\n'
                    '- Partenariat académique avec 3 universités'
                ),
                'sector': ProjectSector.FINTECH,
                'status': ProjectStatus.APPROVED,
                'target_amount': Decimal('150000.00'),
                'raised_amount': Decimal('12000.00'),
                'start_date': today - timedelta(days=5),
                'end_date': today + timedelta(days=45),
                'cover_image': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
                'tiers': [
                    {'title': 'Étudiant Pionnier', 'amount': Decimal('150.00'),
                     'description': 'Accès à 2 modules au choix + certificat de participation.',
                     'perks': ['2 modules', 'Certificat', 'Forum communautaire']},
                    {'title': 'Pro Fintech', 'amount': Decimal('500.00'),
                     'description': 'Accès complet à tous les modules + mentorat.',
                     'perks': ['Accès complet', 'Mentorat 1-to-1', 'LinkedIn badge officiel']},
                ],
                'updates': [],
            },
            {
                'key': 'educonnect',
                'owner': amina,
                'title': 'EduConnect Sahel',
                'description_short': (
                    'Plateforme d\'éducation numérique pour les zones rurales du Sahel. '
                    'Contenus pédagogiques offline, en français et langues locales.'
                ),
                'description_long': (
                    '## EduConnect Sahel — L\'Éducation Sans Frontières\n\n'
                    'EduConnect Sahel propose des contenus éducatifs de primaire à terminale, '
                    'accessibles hors-ligne, en français, wolof, bambara et hausa.\n\n'
                    '### Problème\n'
                    '- 60% des élèves sahéliens n\'ont pas accès à internet\n'
                    '- Taux de scolarisation < 50% dans les zones rurales\n\n'
                    '### Notre approche\n'
                    '- Tablettes solaires pré-chargées avec le contenu\n'
                    '- Synchronisation hebdomadaire via réseau mesh\n'
                    '- Système de gamification pour maintenir l\'engagement'
                ),
                'sector': ProjectSector.EDUCATION,
                'status': ProjectStatus.SUBMITTED,
                'target_amount': Decimal('250000.00'),
                'raised_amount': Decimal('0.00'),
                'start_date': None,
                'end_date': None,
                'cover_image': 'https://images.unsplash.com/photo-1497486751825-1233686d5d80?w=800',
                'tiers': [],
                'updates': [],
            },
        ]

        for pdef in project_defs:
            key = pdef['key']
            if Project.objects.filter(title=pdef['title']).exists():
                proj = Project.objects.get(title=pdef['title'])
                self.stdout.write(_skip(pdef['title']))
            else:
                proj = Project.objects.create(
                    owner=pdef['owner'],
                    title=pdef['title'],
                    description_short=pdef['description_short'],
                    description_long=pdef['description_long'],
                    sector=pdef['sector'],
                    status=pdef['status'],
                    target_amount=pdef['target_amount'],
                    raised_amount=pdef['raised_amount'],
                    start_date=pdef.get('start_date'),
                    end_date=pdef.get('end_date'),
                    cover_image=pdef.get('cover_image'),
                )

                # Paliers
                for t in pdef.get('tiers', []):
                    Tier.objects.create(
                        project=proj,
                        title=t['title'],
                        amount=t['amount'],
                        description=t['description'],
                        perks=t.get('perks', []),
                        max_investors=t.get('max_investors'),
                    )

                # Mises à jour
                for update_title, update_content in pdef.get('updates', []):
                    ProjectUpdate.objects.create(
                        project=proj,
                        author=pdef['owner'],
                        title=update_title,
                        content=update_content,
                        is_published=True,
                    )

                self.stdout.write(_ok(
                    f"{pdef['title']} [{pdef['sector']}] "
                    f"— {len(pdef.get('tiers', []))} paliers "
                    f"— {len(pdef.get('updates', []))} updates"
                ))
            projects[key] = proj

        ecosolar  = projects['ecosolar']
        agri      = projects['agridigital']
        medco     = projects['medconnect']
        fintech_p = projects['fintech']

        # ══════════════════════════════════════════════════════════
        # 3. INVESTISSEMENTS & TRANSACTIONS
        # ══════════════════════════════════════════════════════════
        self.stdout.write(_header("3 — Création des Investissements"))

        def get_tier(project, amount):
            return Tier.objects.filter(project=project, amount=amount).first()

        invest_defs = [
            # (investor, project, amount, stripe_ref)
            (jean_d, ecosolar,  Decimal('2000.00'), 'pi_demo_jdupont_ecosolar'),
            (jean_d, medco,     Decimal('500.00'),  'pi_demo_jdupont_medco'),
            (jean_d, agri,      Decimal('300.00'),  'pi_demo_jdupont_agri'),
            (sophie, ecosolar,  Decimal('500.00'),  'pi_demo_smartin_ecosolar'),
            (sophie, medco,     Decimal('1500.00'), 'pi_demo_smartin_medco'),
            (pierre, agri,      Decimal('300.00'),  'pi_demo_pblanc_agri'),
            (pierre, fintech_p, Decimal('150.00'),  'pi_demo_pblanc_fintech'),
            (fatou,  medco,     Decimal('5000.00'), 'pi_demo_fsow_medco'),
        ]

        for investor, project, amount, stripe_ref in invest_defs:
            if Investment.objects.filter(
                investor=investor, project=project, amount=amount
            ).exists():
                self.stdout.write(_skip(
                    f"{investor.full_name} → {project.title} ({amount}€)"
                ))
                continue

            tier = get_tier(project, amount)
            inv = Investment.objects.create(
                investor=investor,
                project=project,
                tier=tier,
                amount=amount,
                currency='EUR',
                status=InvestmentStatus.CONFIRMED,
                stripe_payment_intent_id=stripe_ref,
                confirmed_at=timezone.now() - timedelta(days=2),
                notes='Investissement de démonstration — seed TFE',
            )

            # Transaction associée
            Transaction.objects.create(
                investment=inv,
                amount=amount,
                currency='EUR',
                transaction_type=TransactionType.INVESTMENT,
                status=TransactionStatus.SUCCESS,
                payment_gateway='STRIPE',
                gateway_ref=stripe_ref,
                gateway_data={
                    'payment_intent': stripe_ref,
                    'status': 'succeeded',
                    'currency': 'eur',
                    'demo': True,
                },
            )
            self.stdout.write(_ok(
                f"{investor.full_name} → {project.title} ({amount}€) "
                f"[tier: {tier.title if tier else 'aucun'}]"
            ))

        # ══════════════════════════════════════════════════════════
        # 4. MESSAGERIE
        # ══════════════════════════════════════════════════════════
        self.stdout.write(_header("4 — Création des Messages"))

        msg_scenarios = [
            {
                'participants': [jean_d, marc],
                'project': ecosolar,
                'messages': [
                    (jean_d, marc,
                     'Bonjour Marc ! Je viens d\'investir 2 000€ dans EcoSolar Tech. '
                     'Pouvez-vous me donner plus d\'informations sur vos perspectives de croissance Q3 ?'),
                    (marc, jean_d,
                     'Bonjour Jean ! Merci beaucoup pour votre confiance et votre investissement. '
                     'Nous prévoyons d\'atteindre 10 000 unités déployées d\'ici fin Q3 avec un '
                     'objectif de MRR de 150 000€. Je serais ravi d\'organiser un call cette semaine.'),
                    (jean_d, marc,
                     'Parfait ! Mardi 10h ou jeudi 14h me conviennent. '
                     'Je suis particulièrement intéressé par votre expansion Maroc. À bientôt !'),
                ],
            },
            {
                'participants': [sophie, amina],
                'project': medco,
                'messages': [
                    (sophie, amina,
                     'Chère Amina, votre vision pour MedConnect est vraiment inspirante. '
                     'J\'ai investi 1 500€ et je souhaiterais en savoir plus sur votre '
                     'modèle de partenariat avec les hôpitaux publics.'),
                    (amina, sophie,
                     'Sophie, merci infiniment ! Nos partenariats hospitaliers fonctionnent '
                     'sur un modèle SaaS avec remontée de données anonymisées pour la recherche. '
                     'Je vous envoie notre pitch deck complet. Seriez-vous disponible pour un '
                     'webinaire privé la semaine prochaine ?'),
                ],
            },
        ]

        for scenario in msg_scenarios:
            p_emails = [u.email for u in scenario['participants']]
            existing = Conversation.objects.filter(
                project=scenario['project']
            ).filter(
                participants__email__in=p_emails
            ).distinct()

            if existing.exists():
                self.stdout.write(_skip(
                    f"Conversation {p_emails[0]} ↔ {p_emails[1]}"
                ))
                continue

            conv = Conversation.objects.create(project=scenario['project'])
            conv.participants.set(scenario['participants'])

            for sender, receiver, content in scenario['messages']:
                Message.objects.create(
                    conversation=conv,
                    sender=sender,
                    receiver=receiver,
                    project=scenario['project'],
                    content=content,
                    is_read=False,
                )
            self.stdout.write(_ok(
                f"Conversation {p_emails[0]} ↔ {p_emails[1]} "
                f"({len(scenario['messages'])} messages)"
            ))

        # ══════════════════════════════════════════════════════════
        # 5. NOTIFICATIONS
        # ══════════════════════════════════════════════════════════
        self.stdout.write(_header("5 — Création des Notifications"))

        notif_defs = [
            # (user, notif_type, title, body, action_url)
            (
                jean_d, NotificationType.INVESTMENT_CONFIRMED,
                'Investissement confirmé — EcoSolar Tech',
                'Votre investissement de 2 000€ dans EcoSolar Tech a été confirmé avec succès. '
                'Bienvenue parmi les co-financeurs du projet !',
                f'/projects/{ecosolar.pk}',
            ),
            (
                jean_d, NotificationType.NEW_MESSAGE,
                'Nouveau message de Marc Lefebvre',
                'Marc Lefebvre vous a répondu concernant EcoSolar Tech. Cliquez pour lire.',
                '/messages',
            ),
            (
                jean_d, NotificationType.PROJECT_EXPIRING,
                'MedConnect — Plus que 5 jours !',
                'Le projet MedConnect dans lequel vous avez investi expire dans 5 jours. '
                'Partagez-le pour aider à atteindre l\'objectif !',
                f'/projects/{medco.pk}',
            ),
            (
                sophie, NotificationType.INVESTMENT_CONFIRMED,
                'Investissement confirmé — MedConnect',
                'Votre investissement de 1 500€ dans MedConnect a été confirmé. Merci !',
                f'/projects/{medco.pk}',
            ),
            (
                sophie, NotificationType.PROJECT_UPDATE,
                'Nouvelle mise à jour — EcoSolar Tech',
                'Marc Lefebvre vient de publier une mise à jour sur EcoSolar Tech : '
                '"Nouveau partenariat avec SunDistrib Africa".',
                f'/projects/{ecosolar.pk}',
            ),
            (
                marc, NotificationType.NEW_INVESTMENT,
                'Nouvel investissement reçu sur EcoSolar Tech',
                'Jean Dupont vient d\'investir 2 000€ dans votre projet EcoSolar Tech. '
                'Votre campagne progresse bien !',
                f'/porteur/projets/{ecosolar.pk}',
            ),
            (
                marc, NotificationType.NEW_MESSAGE,
                'Nouveau message de Jean Dupont',
                'Jean Dupont vous a envoyé un message concernant EcoSolar Tech.',
                '/messages',
            ),
            (
                amina, NotificationType.PROJECT_APPROVED,
                'MedConnect — Projet approuvé !',
                'Félicitations ! Votre projet MedConnect a été approuvé par notre équipe. '
                'Il est maintenant visible sur la plateforme.',
                f'/porteur/projets/{medco.pk}',
            ),
            (
                amina, NotificationType.NEW_INVESTMENT,
                '5 000€ investis dans MedConnect !',
                'Fatou Sow vient d\'investir 5 000€ dans MedConnect au palier Partenaire Stratégique.',
                f'/porteur/projets/{medco.pk}',
            ),
            (
                jean_k, NotificationType.WELCOME,
                'Bienvenue sur Nexora, Jean !',
                'Votre compte porteur de projet est prêt. Commencez à créer votre premier projet '
                'et accédez à notre communauté d\'investisseurs.',
                '/porteur/dashboard',
            ),
            (
                pierre, NotificationType.INVESTMENT_CONFIRMED,
                'Investissement confirmé — AgriDigital Africa',
                'Votre investissement de 300€ dans AgriDigital Africa a été enregistré.',
                f'/projects/{agri.pk}',
            ),
            (
                fatou, NotificationType.INVESTMENT_CONFIRMED,
                'Investissement de 5 000€ confirmé — MedConnect',
                'Votre investissement au palier Partenaire Stratégique a été confirmé. '
                'Amina Diallo va vous contacter prochainement.',
                f'/projects/{medco.pk}',
            ),
            (
                admin, NotificationType.PROJECT_SUBMITTED,
                'Nouveau projet à valider — EduConnect Sahel',
                'Amina Diallo a soumis le projet "EduConnect Sahel" pour validation. '
                'Veuillez l\'examiner dans le panneau d\'administration.',
                '/admin/projets',
            ),
        ]

        for user, ntype, title, body, url in notif_defs:
            if Notification.objects.filter(user=user, title=title).exists():
                self.stdout.write(_skip(f"Notif → {user.email}: {title[:40]}"))
                continue

            Notification.objects.create(
                user=user,
                notification_type=ntype,
                title=title,
                body=body,
                action_url=url,
                is_read=False,
            )
            self.stdout.write(_ok(f"Notif → {user.email}: {title[:50]}"))

        # ══════════════════════════════════════════════════════════
        # RÉCAPITULATIF FINAL
        # ══════════════════════════════════════════════════════════
        self.stdout.write("\n")
        self.stdout.write("\033[1;92m" + "═" * 70 + "\033[0m")
        self.stdout.write("\033[1;92m  ✅  SEED TERMINÉ — RÉCAPITULATIF DES COMPTES\033[0m")
        self.stdout.write("\033[1;92m" + "═" * 70 + "\033[0m")

        self.stdout.write("\n\033[1m  ADMIN\033[0m")
        self.stdout.write(
            "  ┌──────────────────────────────────────┬──────────────────────┐\n"
            "  │ Email                                │ Mot de passe         │\n"
            "  ├──────────────────────────────────────┼──────────────────────┤\n"
            "  │ admin@nexora.com                     │ AdminNexora2025!     │\n"
            "  └──────────────────────────────────────┴──────────────────────┘"
        )

        self.stdout.write("\n\033[1m  PORTEURS DE PROJET\033[0m")
        self.stdout.write(
            "  ┌──────────────────────────────────────┬──────────────────────┐\n"
            "  │ Email                                │ Mot de passe         │\n"
            "  ├──────────────────────────────────────┼──────────────────────┤\n"
            "  │ marc.lefebvre@startup.com            │ Porteur2025!         │\n"
            "  │ amina.diallo@ecotech.com             │ Porteur2025!         │\n"
            "  │ jean.kofi@agridigital.com            │ Porteur2025!         │\n"
            "  └──────────────────────────────────────┴──────────────────────┘"
        )

        self.stdout.write("\n\033[1m  INVESTISSEURS\033[0m")
        self.stdout.write(
            "  ┌──────────────────────────────────────┬──────────────────────┬──────────────┐\n"
            "  │ Email                                │ Mot de passe         │ Portfolio    │\n"
            "  ├──────────────────────────────────────┼──────────────────────┼──────────────┤\n"
            "  │ jean.dupont@invest.com               │ Invest2025!          │ 2 800 €      │\n"
            "  │ sophie.martin@ventures.com           │ Invest2025!          │ 2 000 €      │\n"
            "  │ pierre.blanc@family.com              │ Invest2025!          │   450 €      │\n"
            "  │ fatou.sow@diaspora.com               │ Invest2025!          │ 5 000 €      │\n"
            "  └──────────────────────────────────────┴──────────────────────┴──────────────┘"
        )

        self.stdout.write("\n\033[1m  PROJETS CRÉÉS\033[0m")
        self.stdout.write(
            "  ┌──────────────────────┬────────────┬──────────┬──────────┬────────────┐\n"
            "  │ Titre                │ Secteur    │ Objectif │ Levé     │ Statut     │\n"
            "  ├──────────────────────┼────────────┼──────────┼──────────┼────────────┤\n"
            "  │ EcoSolar Tech        │ GreenTech  │ 500 000€ │ 390 000€ │ APPROVED   │\n"
            "  │ AgriDigital Africa   │ AgriTech   │ 200 000€ │  90 000€ │ APPROVED   │\n"
            "  │ MedConnect           │ Santé      │ 300 000€ │ 276 000€ │ APPROVED   │\n"
            "  │ FinTech Académie     │ Fintech    │ 150 000€ │  12 000€ │ APPROVED   │\n"
            "  │ EduConnect Sahel     │ Éducation  │ 250 000€ │       0€ │ SUBMITTED  │\n"
            "  └──────────────────────┴────────────┴──────────┴──────────┴────────────┘"
        )

        self.stdout.write(
            f"\n\033[92m  Investissements : {Investment.objects.count()} | "
            f"Transactions : {Transaction.objects.count()} | "
            f"Messages : {Message.objects.count()} | "
            f"Notifications : {Notification.objects.count()}\033[0m"
        )
        self.stdout.write("\n\033[1;92m  🚀 La plateforme est prête pour la démonstration TFE !\033[0m\n")
