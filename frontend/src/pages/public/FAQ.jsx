import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, Rocket, ShieldCheck, CreditCard, User, HelpCircle, Mail, MessageSquare } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import styles from './FAQ.module.css';

const FAQ_DATA = [
  {
    category: "Investissement",
    icon: <Rocket size={24} />,
    color: "#60A5FA",
    questions: [
      { q: "Comment fonctionne l'investissement sur Nexora ?", r: "Vous parcourez le catalogue de projets, choisissez celui qui correspond à vos valeurs, et sélectionnez un palier d'investissement sécurisé via Stripe. Vous recevrez ensuite vos contreparties ou titres selon le projet." },
      { q: "Quel est le montant minimum pour investir ?", r: "La majorité de nos projets proposent des tickets d'entrée dès 50 €. Cela dépendra cependant des créateurs qui fixent leurs propres paliers." },
      { q: "Que se passe-t-il si l'objectif de la campagne n'est pas atteint ?", r: "Nexora utilise le modèle 'Tout ou Rien'. Si l'objectif financier n'est pas atteint à la date d'échéance, tous les investisseurs sont intégralement remboursés sans aucun frais de plateforme." },
      { q: "Quelles sont les contreparties proposées ?", r: "Chaque projet définit ses contreparties (goodies, accès anticipé, produits, parts sociales pour les startups). Celles-ci sont visibles dans la section 'Paliers' de chaque campagne." },
      { q: "Puis-je annuler mon investissement ?", r: "Tant que la campagne est toujours en cours, vous pouvez révoquer votre engagement sous 14 jours depuis votre Dashboard Investisseur." }
    ]
  },
  {
    category: "Projets (Porteurs)",
    icon: <HelpCircle size={24} />,
    color: "#34D399",
    questions: [
      { q: "Comment soumettre mon projet ?", r: "Inscrivez-vous en tant que Porteur, puis accédez à votre Tableau de Bord et cliquez sur 'Créer un Projet'. Vous serez guidé via un assistant en 3 étapes." },
      { q: "Quels sont les critères de validation ?", r: "Notre équipe (et l'IA Nexora) vérifie la viabilité commerciale, l'éthique du projet, la clarté du pitch deck et la bonne structuration des paliers." },
      { q: "Quel est le délai d'examen ?", r: "Une fois soumis, nos équipes analysent le dossier et rendent une réponse (approbation, demande de modifications, ou refus) sous 48 à 72h ouvrées." },
      { q: "Quelles sont les commissions prélevées par la plateforme ?", r: "Nexora prélève une commission de 5% uniquement en cas de réussite (objectif atteint). Aucun frais n'est prélevé si la campagne échoue." },
      { q: "Puis-je prolonger la durée de ma campagne ?", r: "La durée de base est comprise entre 15 et 90 jours (loi européenne). Sous réserve d'approbation d'un modérateur, une extension unique de 15 jours peut être accordée en cas de quasi succès." }
    ]
  },
  {
    category: "Sécurité & RGPD",
    icon: <ShieldCheck size={24} />,
    color: "#F87171",
    questions: [
      { q: "Comment mes données personnelles sont-elles protégées ?", r: "Vos données sont chiffrées de bout en bout et conservées sur des serveurs sécurisés en UE. Vous pouvez demander un export RGPD ou la suppression totale via vos Paramètres." },
      { q: "Qu'est-ce que la vérification KYC (Know Your Customer) ?", r: "C'est une obligation légale pour la lutte contre la fraude fiscale. Avant d'investir ou de collecter de gros montants, vous devrez fournir une pièce d'identité." },
      { q: "Puis-je protéger la Propriété Intellectuelle de mon projet ?", r: "Il est de la responsabilité du porteur de breveter son concept avant diffusion publique. Néanmoins, tous les projets sont horodatés et liés contractuellement." },
      { q: "Les créateurs de projets sont-ils vérifiés ?", r: "Oui. Chaque créateur subit un KYC strict avant que son projet ne puisse récolter des fonds. Nous validons également les Kbis des entreprises (B2B)." }
    ]
  },
  {
    category: "Paiements",
    icon: <CreditCard size={24} />,
    color: "#FBBF24",
    questions: [
      { q: "Quelles sont les méthodes de paiement acceptées ?", r: "Nous supportons Mastercard, Visa, Amex, ainsi que Apple Pay et Google Pay via notre partenaire de paiement Stripe." },
      { q: "Quand suis-je réellement débité ?", r: "Pour la plupart des projets, une empreinte bancaire est conservée. Vous êtes réellement prélevé uniquement si la campagne atteint officiellement son objectif." },
      { q: "Puis-je obtenir un reçu fiscal pour déduction d'impôts ?", r: "Si le projet relève du Mécénat, du Don (associations) ou de l'Investissement (PEA-PME), le porteur est tenu de vous fournir une attestation fiscale automatique." },
      { q: "Que faire si ma carte expire avant la fin de la collecte ?", r: "Le système Stripe vous enverra un email automatique pour mettre à jour votre carte si la collecte doit être validée alors que votre mode de paiement n'est plus valable." }
    ]
  },
  {
    category: "Compte",
    icon: <User size={24} />,
    color: "#A78BFA",
    questions: [
      { q: "Comment modifier mon email ?", r: "Votre e-mail principal est lié à la sécurité de votre compte (KYC). Vous devez contacter le support pour procéder au transfert d'adresse." },
      { q: "Puis-je avoir un profil Porteur et un profil Investisseur en même temps ?", r: "Absolument. Un porteur de projet conserve la capacité d'investir et de soutenir les autres initiatives visibles sur la plateforme." }
    ]
  }
];

const FAQAccordionItem = ({ q, r }) => {
   const [isOpen, setIsOpen] = useState(false);
   
   return (
      <div className={`${styles.accordionItem} ${isOpen ? styles.itemOpen : ''}`}>
         <button className={styles.accordionHeader} onClick={() => setIsOpen(!isOpen)}>
            <span className={styles.questionText}>{q}</span>
            <ChevronDown size={20} className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`} />
         </button>
         <AnimatePresence>
            {isOpen && (
               <motion.div 
                  initial={{ height: 0, opacity: 0 }} 
                  animate={{ height: "auto", opacity: 1 }} 
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  style={{ overflow: 'hidden' }}
               >
                  <div className={styles.accordionBody}>
                     <p>{r}</p>
                  </div>
               </motion.div>
            )}
         </AnimatePresence>
      </div>
   );
};

const FAQ = () => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Investissement");

  const filteredData = FAQ_DATA.filter(cat => activeCategory === "all" || cat.category === activeCategory)
  .map(cat => ({
     ...cat,
     questions: cat.questions.filter(qItem => 
        qItem.q.toLowerCase().includes(search.toLowerCase()) || 
        qItem.r.toLowerCase().includes(search.toLowerCase())
     )
  })).filter(cat => cat.questions.length > 0);

  return (
    <div className={styles.pageWrap}>
      <Navbar />

      {/* Hero FAQ */}
      <section className={styles.hero}>
        <div className={styles.heroGlow}></div>
        <div className={styles.containerWrap}>
           <h1 className={styles.heroTitle}>Comment pouvons-nous vous aider ?</h1>
           <p className={styles.heroSub}>Recherchez parmi nos ressources ou parcourez nos guides.</p>
           
           <div className={styles.searchBox}>
              <Search className={styles.searchIcon} size={20} />
              <input 
                 type="text" 
                 placeholder="Investissement, frais, sécurité, compte..." 
                 className={styles.searchInput}
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
              />
           </div>
        </div>
      </section>

      {/* Content */}
      <section className={styles.contentSection}>
         <div className={styles.containerWrap}>
            
            {!search && (
               <div className={styles.categoriesGrid}>
                  {FAQ_DATA.map(cat => (
                     <button 
                        key={cat.category} 
                        className={`${styles.categoryCard} ${activeCategory === cat.category ? styles.catActive : ''}`}
                        onClick={() => setActiveCategory(cat.category)}
                     >
                        <div className={styles.catIconWrapper} style={{color: cat.color}}>{cat.icon}</div>
                        <h3 className={styles.catName}>{cat.category}</h3>
                     </button>
                  ))}
               </div>
            )}

            <div className={styles.faqList}>
               {filteredData.length > 0 ? (
                  filteredData.map(cat => (
                     <div key={cat.category} className={styles.catGroup}>
                        <h2 className={styles.groupTitle} style={{color: cat.color}}>{cat.category}</h2>
                        <div className={styles.accordionContainer}>
                           {cat.questions.map((item, idx) => (
                              <FAQAccordionItem key={idx} q={item.q} r={item.r} />
                           ))}
                        </div>
                     </div>
                  ))
               ) : (
                  <div className={styles.noResults}>
                     <HelpCircle size={48} opacity={0.5} />
                     <h3>Aucun résultat trouvé pour "{search}"</h3>
                     <p>Essayez d'utiliser d'autres mots-clés ou utilisez notre formulaire de contact en bas de page.</p>
                  </div>
               )}
            </div>

         </div>
      </section>

      {/* Contact Form Support */}
      <section className={styles.supportSection}>
         <div className={styles.containerWrap}>
            <div className={styles.supportLayout}>
               <div className={styles.supportText}>
                  <h2>Vous n'avez pas trouvé de réponse ?</h2>
                  <p>Notre équipe client est à votre disposition 24h/24 et 7j/7 pour la gestion de vos comptes, vérifications légales ou toute autre question technique concernant notre plateforme d'investissement.</p>
                  <div className={styles.supportMails}>
                     <div className={styles.mailItem}><Mail size={16} /> support@nexora.io</div>
                     <div className={styles.mailItem}><MessageSquare size={16} /> Chat en direct (10h - 18h)</div>
                  </div>
               </div>
               
               <form className={styles.supportForm} onSubmit={e => {e.preventDefault(); alert("Demande envoyée au support !");}}>
                   <div className={styles.formRow}>
                      <input type="text" placeholder="Prénom" required />
                      <input type="email" placeholder="Adresse email" required />
                   </div>
                   <select required>
                      <option value="">Sujet de votre demande...</option>
                      <option value="inv">Je souhaite investir (Problème paiement)</option>
                      <option value="proj">Mon projet (Modération, Lancement)</option>
                      <option value="tech">Support Technique ou Sécurité</option>
                      <option value="other">Autre / Presse</option>
                   </select>
                   <textarea rows={4} placeholder="Comment pouvons-nous vous aider aujourd'hui ?" required></textarea>
                   <button type="submit" className={styles.submitBtn}>Envoyer la demande</button>
               </form>
            </div>
         </div>
      </section>

      <Footer />
    </div>
  );
};

export default FAQ;
