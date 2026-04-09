import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { ShieldCheck, Target, TrendingUp, Award, Briefcase } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ProjectCard from '../../components/shared/ProjectCard';
import api from '../../services/api';
import styles from '../shared/Profil.module.css'; // Reusing base layout CSS

const ProfilInvestisseur = () => {
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // MOCK PUBLIC PROFILE FETCH
        setTimeout(() => {
            setProfile({
                id: id || "inv-123",
                full_name: "Jean Dupont",
                role: "investisseur",
                avatar: "https://api.dicebear.com/6.x/initials/svg?seed=Jean Dupont",
                bio: "Business Angel passionné par la GreenTech et l'économie circulaire. J'accompagne activement les fondateurs dans leur développement stratégique.",
                stats: { nb_funded: 12, favorite_sector: "GreenTech" },
                public_portfolio: [
                    { id: '1', title: 'EcoSolar Tech', sector: 'GreenTech', cover_image: '/images/placeholder1.jpg', progress_percent: 100 },
                    { id: '2', title: 'AgriDigital', sector: 'AgriTech', cover_image: '/images/placeholder2.jpg', progress_percent: 85 }
                ]
            });
            setIsLoading(false);
        }, 800);
    }, [id]);

    if (isLoading) return <DashboardLayout title="Chargement du profil..."><div style={{color:'var(--text-muted)'}}>Chargement...</div></DashboardLayout>;
    if (!profile) return <DashboardLayout title="Introuvable"><div style={{color:'var(--color-danger)'}}>Profil non trouvé.</div></DashboardLayout>;

    return (
        <DashboardLayout title={`Profil Public : ${profile.full_name}`}>
            <div className={styles.heroSection}>
                <div className={styles.heroGradient}></div>
                <div className={styles.profileHeader}>
                    <div className={styles.avatarContainer}>
                        <img src={profile.avatar} alt="Avatar" className={styles.avatarImg} />
                    </div>
                    <div className={styles.profileMeta}>
                        <h2 className={styles.profileName}>{profile.full_name}</h2>
                        <div className={styles.profileRole}>
                            <Briefcase size={16} /> Investisseur Vérifié
                        </div>
                        <div className={styles.badgesWrapper}>
                            <div className={styles.kycBadge}><ShieldCheck size={14}/> KYC Validé</div>
                            <div className={styles.kycBadge} style={{background:'rgba(245,158,11,0.1)', color:'var(--color-warning)'}}>
                                <Award size={14}/> Top Investisseur 2026
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.infoGrid} style={{marginBottom: '32px'}}>
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className={styles.infoColMain} style={{background:'var(--bg-card)', padding:32, borderRadius:16, border:'1px solid var(--border-card)'}}>
                    <h4 className={styles.infoSubtitle}>À propos</h4>
                    <p className={styles.bioText} style={{fontSize: 16}}>{profile.bio}</p>
                </motion.div>
                
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0, transition:{delay:0.1}}} className={styles.infoColSide} style={{background:'var(--bg-card)', padding:32, borderRadius:16, border:'1px solid var(--border-card)'}}>
                    <h4 className={styles.infoSubtitle}>Statistiques</h4>
                    <div style={{display:'flex', flexDirection:'column', gap:16}}>
                        <div style={{display:'flex', alignItems:'center', gap:12}}>
                            <div style={{padding:8, borderRadius:8, background:'rgba(26,110,250,0.1)', color:'var(--color-primary)'}}><Target size={20}/></div>
                            <div><div style={{fontSize:20, fontWeight:'bold'}}>{profile.stats.nb_funded}</div><div style={{fontSize:12, color:'var(--text-muted)'}}>Projets financés</div></div>
                        </div>
                        <div style={{display:'flex', alignItems:'center', gap:12}}>
                            <div style={{padding:8, borderRadius:8, background:'rgba(16,185,129,0.1)', color:'var(--color-success)'}}><TrendingUp size={20}/></div>
                            <div><div style={{fontSize:16, fontWeight:'bold'}}>{profile.stats.favorite_sector}</div><div style={{fontSize:12, color:'var(--text-muted)'}}>Secteur de prédilection</div></div>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div>
                <h3 style={{fontSize: 20, marginBottom: 24}}>Projets soutenus publiquement</h3>
                <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:24}}>
                    {profile.public_portfolio.map(proj => (
                        <div key={proj.id} style={{background:'var(--bg-card)', borderRadius:16, overflow:'hidden', border:'1px solid var(--border-card)'}}>
                            <div style={{height:140, background:'var(--bg-input)', backgroundImage:`url(${proj.cover_image})`, backgroundSize:'cover', backgroundPosition:'center'}}></div>
                            <div style={{padding:16}}>
                                <span style={{fontSize:11, color:'var(--color-primary)', fontWeight:'bold', textTransform:'uppercase'}}>{proj.sector}</span>
                                <h4 style={{margin:'4px 0 12px 0'}}>{proj.title}</h4>
                                <div style={{width:'100%', height:6, background:'var(--bg-input)', borderRadius:3, overflow:'hidden'}}>
                                    <div style={{width:`${proj.progress_percent}%`, height:'100%', background:'var(--color-primary)'}}></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ProfilInvestisseur;
