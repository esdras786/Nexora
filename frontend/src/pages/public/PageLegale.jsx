import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import styles from "./PageLegale.module.css";

const PageLegale = ({ type = "cgu" }) => {
  const getContent = () => {
    switch (type) {
      case "cgu":
        return {
          title: "Conditions Générales d'Utilisation",
          sections: [
            {
              heading: "Acceptation des Conditions",
              content:
                "En accédant et en utilisant la plateforme Nexora, vous acceptez d'être lié par ces Conditions Générales d'Utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser cette plateforme. Nexora se réserve le droit de modifier ces conditions à tout moment, et les modifications seront effectives immédiatement après publication.",
            },
            {
              heading: "Inscription et Compte Utilisateur",
              content:
                "Pour utiliser certaines fonctionnalités de Nexora, vous devez créer un compte en fournissant des informations exactes et complètes. Vous êtes responsable de maintenir la confidentialité de vos identifiants et du mot de passe. Vous acceptez d'être responsable de toute activité effectuée sous votre compte.",
            },
            {
              heading: "Utilisation Autorisée",
              content:
                "Vous acceptez d'utiliser cette plateforme uniquement à des fins légales et de ne pas l'utiliser de manière frauduleuse, abusive ou contraire à la loi. Toute utilisation à des fins commerciales non autorisées est strictement interdite sans accord signé.",
            },
            {
              heading: "Responsabilités",
              content:
                'Nexora fournit la plateforme "tel quel" sans garantie. Nous ne sommes pas responsables des pertes financières résultant de vos décisions d\'investissement. Chaque investissement comporte des risques, y compris le risque de perte totale du capital investi.',
            },
            {
              heading: "Modification des CGU",
              content:
                "Les présentes CGU peuvent être modifiées à tout moment. Les modifications entreront en vigueur dès leur publication. Votre utilisation continue de la plateforme après les modifications signifie votre acceptation des nouvelles conditions.",
            },
          ],
        };

      case "confidentialite":
        return {
          title: "Politique de Confidentialité",
          sections: [
            {
              heading: "Données Collectées",
              content:
                "Nexora collecte des données personnelles incluant votre nom, adresse e-mail, numéro de téléphone, adresse postale, et informations d'identification nécessaires à la conformité KYC (Know Your Customer). Nous collectons également des données d'utilisation à travers les cookies et les journaux d'accès.",
            },
            {
              heading: "Usage des Données",
              content:
                "Vos données personnelles sont utilisées pour vous fournir nos services, traiter vos investissements, communiquer avec vous, et vous envoyer des mises à jour importantes. Nous n'utilisons pas vos données à des fins de marketing sans consentement explicite.",
            },
            {
              heading: "Conservation des Données",
              content:
                "Nous conservons vos données personnelles aussi longtemps que nécessaire pour vous fournir nos services et respecter nos obligations légales. Les données sont stockées de manière sécurisée avec des mesures de protection appropriées.",
            },
            {
              heading: "Droits RGPD",
              content:
                "Conformément au Règlement Général sur la Protection des Données (RGPD), vous avez le droit d'accéder à vos données personnelles, de les rectifier, de les supprimer, et de vous opposer à leur traitement. Vous pouvez exercer ces droits en nous contactant à l'adresse e-mail fournie ci-dessous.",
            },
            {
              heading: "Contact et Responsable",
              content:
                "Pour toute question concernant cette politique de confidentialité ou l'exercice de vos droits, veuillez nous contacter à : contact@nexora.app",
            },
          ],
        };

      case "mentions-legales":
        return {
          title: "Mentions Légales",
          sections: [
            {
              heading: "Éditeur de la Plateforme",
              content:
                "La plateforme Nexora est un projet développé à titre académique (Travail de Fin d'Études - TFE) à [Établissement scolaire]. Nexora Platform n'est pas une entreprise réelle et ne propose pas de services financiers réglementés. Cette plateforme est créée à des fins pédagogiques et de démonstration.",
            },
            {
              heading: "Hébergement",
              content:
                "La plateforme Nexora est hébergée sur les infrastructure de Vercel (frontend) et Render/PythonAnywhere (backend). Ces services hébergeurs fournissent la continuité et la disponibilité de nos services.",
            },
            {
              heading: "Responsable de Publication",
              content:
                "Directeur de la publication : [Nom du responsable]. Cette plateforme est soumise à la législation française en matière de protection des données et de commerce électronique.",
            },
            {
              heading: "Limitations de Responsabilité",
              content:
                "Nexora ne peut être tenu responsable des interruptions de service, des pertes de données, ou des dommages résultant de l'utilisation de la plateforme. Les utilisateurs utilisent cette plateforme à leurs risques et périls.",
            },
            {
              heading: "Contact",
              content:
                "Pour toute question ou réclamation, veuillez nous contacter à : contact@nexora.app ou via le formulaire de contact sur le site.",
            },
          ],
        };

      case "guide-investisseur":
        return {
          title: "Guide de l'Investisseur",
          sections: [
            {
              heading: "Comment Investir sur Nexora",
              content:
                "Investir sur Nexora est simple : créez un compte, complétez votre profil KYC, parcourez les projets disponibles, sélectionnez un montant d'investissement, et effectuez le paiement via Stripe. Votre investissement sera enregistré et vous recevrez une confirmation par e-mail.",
            },
            {
              heading: "Comprendre les Risques",
              content:
                "Investir dans les startups comporte des risques importants. Vous pouvez perdre tout votre investissement. Les performances passées ne garantissent pas les résultats futurs. Investissez uniquement des montants que vous pouvez vous permettre de perdre. Diversifiez votre portefeuille pour réduire les risques.",
            },
            {
              heading: "Les Paliers d'Investissement",
              content:
                "Chaque projet peut proposer plusieurs paliers (tiers) d'investissement avec des montants minimums différents et des avantages spécifiques. Vous pouvez choisir un palier proposé ou investir un montant personnalisé (minimum 50 €). Lisez attentivement la description de chaque palier pour comprendre les rendements estimés et les avantages.",
            },
            {
              heading: "Suivi de Votre Portfolio",
              content:
                "Depuis votre tableaux de bord investisseur, vous pouvez suivre tous vos investissements, consulter les mises à jour des projets, et accéder aux rapports financiers. Les porteurs de projet vous tiendront régulièrement informé de l'avancement.",
            },
            {
              heading: "Questions Fréquentes",
              content:
                "Pour plus d'informations et des réponses aux questions courantes, consultez notre page FAQ. Vous y trouverez des détails sur les frais de plateforme (5%), les délais de paiement, et les procédures de remboursement.",
            },
          ],
        };

      case "fiscalite":
        return {
          title: "Avantages Fiscaux et Cadre Légal",
          sections: [
            {
              heading: "Introduction",
              content:
                "Cette section fournit des informations générales sur les considérations fiscales liées au crowdfunding. Veuillez consulter un expert comptable ou fiscaliste pour des conseils personnalisés adaptés à votre situation.",
            },
            {
              heading: "Cadre Légal et Réglementaire",
              content:
                "En France, le crowdfunding est réglementé par les autorités financières (ORIAS, ACPR). Cependant, Nexora est une plateforme académique et ne propose pas de services financiers réglementés. Cette plateforme est basée sur un modèle théorique et n'est pas conforme aux exigences réglementaires des vraies plateformes de crowdfunding.",
            },
            {
              heading: "Considerations Fiscales",
              content:
                "Les gains en capital issus d'investissements en startup peuvent être soumis à l'impôt sur le revenu selon votre juridiction. Certaines réductions fiscales peuvent être disponibles (ex : Pinel, Girardin...) mais dépendent du statut et de la localisation du projet. Nous recommandons fortement de consulter un conseiller fiscal avant d'investir.",
            },
            {
              heading: "Disclaimer - Projet Académique",
              content:
                "Nexora est un projet pédagogique créé à titre académique et ne fonctionne pas en conditions réelles. Les investissements simulés ne sont pas authentiques et ne génèrent pas de rendements réels. Aucun argent réel n'est transféré ou investi. Cette plateforme est destinée à la démonstration et à l'apprentissage uniquement.",
            },
            {
              heading: "Conseil Professionnel",
              content:
                "Avant d'investir dans des projets réels via d'autres plateformes, consultez toujours un conseiller financier indépendant. Les décisions d'investissement doivent être basées sur des informations complètes et une compréhension des risques.",
            },
          ],
        };

      default:
        return {
          title: "Page Non Trouvée",
          sections: [
            {
              heading: "Erreur",
              content: "Le type de page demandé n'existe pas.",
            },
          ],
        };
    }
  };

  const content = getContent();

  return (
    <div>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>{content.title}</h1>
          {content.sections.map((section, index) => (
            <section key={index} className={styles.section}>
              <h2 className={styles.heading}>{section.heading}</h2>
              <p className={styles.paragraph}>{section.content}</p>
            </section>
          ))}
          <div className={styles.footer_note}>
            <p>
              Mis à jour le {new Date().toLocaleDateString("fr-FR")} — Dernière
              modification de cette page disponible sur demande auprès de
              contact@nexora.app
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PageLegale;
