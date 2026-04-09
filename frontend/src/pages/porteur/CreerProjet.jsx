import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, ChevronLeft, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import DashboardLayout from '../../components/layout/DashboardLayout';
import FileUpload from '../../components/shared/FileUpload';
import api from '../../services/api';
import { toast } from 'react-toastify';
import styles from './CreerProjet.module.css';

// --- SCHEMAS ZOD ---
const step1Schema = z.object({
  title: z.string().min(3, "Trop court").max(120, "Trop long"),
  sector: z.string().min(1, "Veuillez sélectionner un secteur"),
  target_amount: z.number().min(1000, "1000$ minimum"),
  duration_days: z.number().min(15).max(90),
  short_description: z.string().min(50, "50 crac. min").max(500, "500 char. max"),
  stage: z.string().min(1, "Veuillez sélectionner le stade de maturité"),
});

const step2Schema = z.object({
  long_description: z.string().min(100, "Veuillez détailler davantage votre présentation."),
  pitch_deck_url: z.string().optional(),
  video_url: z.string().url("Veuillez entrer une URL valide").optional().or(z.literal("")),
  cover_image: z.string().optional(),
});

const step3Schema = z.object({
  tiers: z.array(z.object({
      min_amount: z.number().min(50, "50€ minimum"),
      title: z.string().min(3, "Titre obligatoire"),
      description: z.string().min(10, "10 char min").max(300, "300 char max")
  })).min(1, "Vous devez définir au moins un palier."),
  team: z.array(z.object({
      name: z.string().min(2, "Nom obligatoire"),
      role: z.string().min(2, "Rôle obligatoire"),
      linkedin: z.string().url("URL optionnelle").optional().or(z.literal("")),
      avatar: z.string().optional()
  }))
});

const formSchema = z.object({
   ...step1Schema.shape,
   ...step2Schema.shape,
   ...step3Schema.shape
});

const DRAFT_KEY = "nexora_draft_project";

const CreerProjet = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftId, setDraftId] = useState(null);

  const { register, control, handleSubmit, watch, setValue, trigger, formState: { errors } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
       title: "", sector: "", target_amount: 10000, duration_days: 30, short_description: "", stage: "Amorçage",
       long_description: "", pitch_deck_url: "", video_url: "", cover_image: "",
       tiers: [{ min_amount: 100, title: "Supporter", description: "Remerciements" }],
       team: [{ name: "", role: "", linkedin: "", avatar: "" }]
    }
  });

  const { fields: tierFields, append: appendTier, remove: removeTier } = useFieldArray({ control, name: "tiers" });
  const { fields: teamFields, append: appendTeam, remove: removeTeam } = useFieldArray({ control, name: "team" });

  const watchAllFields = watch();

  // Load from local storage
  useEffect(() => {
     const saved = localStorage.getItem(DRAFT_KEY);
     if (saved) {
         try {
             const data = JSON.parse(saved);
             Object.keys(data).forEach(key => setValue(key, data[key]));
         } catch(e){}
     }
  }, [setValue]);

  // Auto-save
  useEffect(() => {
     const timer = setTimeout(() => {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(watchAllFields));
     }, 3000);
     return () => clearTimeout(timer);
  }, [watchAllFields]);

  const handleNext = async () => {
    let valid = false;
    if (step === 1) valid = await trigger(["title", "sector", "target_amount", "duration_days", "short_description", "stage"]);
    if (step === 2) valid = await trigger(["long_description", "video_url"]);
    
    if (valid) {
       setStep(s => s + 1);
       window.scrollTo(0,0);
    }
  };

  const handlePrev = () => setStep(s => s - 1);

  const onSubmit = async (data) => {
     try {
         setIsSubmitting(true);
         // Simulate formatting for backend
         const payload = {
             title: data.title,
             sector: data.sector,
             target_amount: data.target_amount,
             duration_days: data.duration_days,
             short_description: data.short_description,
             stage: data.stage,
             long_description: data.long_description,
             status: 'SUBMITTED' // Envoie en modération
         };
         
         // Real call 
         // const res = await api.post('/projects/', payload);
         
         // Mock
         await new Promise(r => setTimeout(r, 1500));
         
         localStorage.removeItem(DRAFT_KEY);
         toast.success("Votre projet a été soumis pour validation !");
         navigate('/mes-projets');
         
     } catch (err) {
         toast.error("Erreur lors de la soumission.");
     } finally {
         setIsSubmitting(false);
     }
  };


  const renderStep1 = () => (
     <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className={styles.stepContent}>
        <h3 className={styles.stepTitle}>Informations Générales</h3>
        
        <div className={styles.formGroup}>
           <label>Titre du projet *</label>
           <input type="text" {...register("title")} className={errors.title ? styles.inputError : ''} placeholder="Ex: Nexora - Révolution du Crowdfunding" />
           {errors.title && <span className={styles.errorText}>{errors.title.message}</span>}
           <div className={styles.charCount}>{watch("title")?.length || 0}/120</div>
        </div>

        <div className={styles.formRow}>
           <div className={styles.formGroup}>
              <label>Secteur *</label>
              <select {...register("sector")} className={errors.sector ? styles.inputError : ''}>
                 <option value="">Sélectionnez un secteur...</option>
                 <option value="TECH">💻 Technologie & FinTech</option>
                 <option value="GREEN">🌿 GreenTech & Environnement</option>
                 <option value="HEALTH">🏥 Santé & Biotech</option>
                 <option value="AGRI">🌾 AgriTech</option>
                 <option value="OTHER">💡 Autre</option>
              </select>
              {errors.sector && <span className={styles.errorText}>{errors.sector.message}</span>}
           </div>
           
           <div className={styles.formGroup}>
              <label>Montant cible (€) *</label>
              <input type="number" {...register("target_amount", { valueAsNumber: true })} className={errors.target_amount ? styles.inputError : ''} />
              {errors.target_amount && <span className={styles.errorText}>{errors.target_amount.message}</span>}
           </div>
        </div>

        <div className={styles.formGroup}>
           <label>Stade de maturité *</label>
           <div className={styles.radioGroup}>
              {["Idéation", "Pré-amorçage", "Amorçage", "Série A"].map(st => (
                 <label key={st} className={styles.radioLabel}>
                    <input type="radio" value={st} {...register("stage")} />
                    <div className={styles.radioBox}>{st}</div>
                 </label>
              ))}
           </div>
        </div>

        <div className={styles.formGroup}>
           <label>Durée de la campagne : {watch("duration_days")} jours</label>
           <input type="range" min="15" max="90" {...register("duration_days", { valueAsNumber: true })} className={styles.rangeInput} />
        </div>

        <div className={styles.formGroup}>
           <label>Pitch court (Accroche) *</label>
           <textarea {...register("short_description")} rows="3" placeholder="En une phrase, pourquoi investir chez vous ?" className={errors.short_description ? styles.inputError : ''}></textarea>
           {errors.short_description && <span className={styles.errorText}>{errors.short_description.message}</span>}
           <div className={styles.charCount}>{watch("short_description")?.length || 0}/500</div>
        </div>
     </motion.div>
  );

  const renderStep2 = () => (
     <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className={styles.stepContent}>
        <h3 className={styles.stepTitle}>Présentation Détaillée</h3>
        
        <div className={styles.formGroup}>
           <label>Description longue *</label>
           {/* Normalement un editeur riche (Quill/Tiptap), ici fallback textarea pour démo */}
           <textarea {...register("long_description")} rows="10" placeholder="Décrivez le problème, la solution, le marché, l'équipe..." className={errors.long_description ? styles.inputError : ''}></textarea>
           {errors.long_description && <span className={styles.errorText}>{errors.long_description.message}</span>}
        </div>

        <div className={styles.formGroup}>
           <label>Vidéo Pitch (URL Youtube/Vimeo)</label>
           <input type="url" {...register("video_url")} placeholder="https://youtube.com/watch?v=..." />
           {errors.video_url && <span className={styles.errorText}>{errors.video_url.message}</span>}
        </div>

        <FileUpload 
           label="Image de couverture (JPG/PNG)" 
           accept={{"image/*":[]}}
           onUpload={(url) => setValue("cover_image", url)}
        />
        
        <FileUpload 
           label="Pitch Deck (PDF)" 
           accept={{"application/pdf":[]}}
           onUpload={(url) => setValue("pitch_deck_url", url)}
        />
     </motion.div>
  );

  const renderStep3 = () => (
     <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className={styles.stepContent}>
        <h3 className={styles.stepTitle}>Paliers d'Investissement & Équipe</h3>
        
        {/* Paliers */}
        <div className={styles.sectionBlock}>
           <h4 className={styles.sectionTitle}>Paliers de financement</h4>
           {tierFields.map((field, index) => (
              <div key={field.id} className={styles.arrayItem}>
                 <button type="button" onClick={() => removeTier(index)} className={styles.btnRemove}><Trash2 size={16}/></button>
                 <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                       <label>Titre du palier</label>
                       <input type="text" {...register(`tiers.${index}.title`)} />
                       {errors?.tiers?.[index]?.title && <span className={styles.errorText}>{errors.tiers[index].title.message}</span>}
                    </div>
                    <div className={styles.formGroup}>
                       <label>Montant minimal (€)</label>
                       <input type="number" {...register(`tiers.${index}.min_amount`, {valueAsNumber: true})} />
                       {errors?.tiers?.[index]?.min_amount && <span className={styles.errorText}>{errors.tiers[index].min_amount.message}</span>}
                    </div>
                 </div>
                 <div className={styles.formGroup}>
                    <label>Contrepartie</label>
                    <textarea {...register(`tiers.${index}.description`)} rows="2"></textarea>
                 </div>
              </div>
           ))}
           {tierFields.length < 5 && (
              <button type="button" onClick={() => appendTier({ min_amount: 100, title: "", description: "" })} className={styles.btnAdd}>
                 <Plus size={16}/> Ajouter un palier
              </button>
           )}
        </div>

        {/* Équipe */}
        <div className={styles.sectionBlock}>
           <h4 className={styles.sectionTitle}>Équipe Fondatrice</h4>
           {teamFields.map((field, index) => (
              <div key={field.id} className={styles.arrayItem}>
                 <button type="button" onClick={() => removeTeam(index)} className={styles.btnRemove}><Trash2 size={16}/></button>
                 <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                       <label>Nom Complet</label>
                       <input type="text" {...register(`team.${index}.name`)} />
                    </div>
                    <div className={styles.formGroup}>
                       <label>Rôle</label>
                       <input type="text" {...register(`team.${index}.role`)} />
                    </div>
                 </div>
                 <div className={styles.formGroup}>
                    <label>Lien LinkedIn</label>
                    <input type="url" {...register(`team.${index}.linkedin`)} placeholder="https://linkedin.com/..." />
                 </div>
              </div>
           ))}
           {teamFields.length < 6 && (
              <button type="button" onClick={() => appendTeam({ name: "", role: "", linkedin: "", avatar: "" })} className={styles.btnAdd}>
                 <Plus size={16}/> Ajouter un membre
              </button>
           )}
        </div>
        
        {/* Validation finale */}
        <div className={styles.formGroup} style={{marginTop: 32}}>
           <label className={styles.checkboxLabel}>
              <input type="checkbox" required />
              <span>Je confirme que toutes les informations saisies sont exactes et j'accepte qu'elles soient transmises à l'équipe de modération Nexora.</span>
           </label>
        </div>
     </motion.div>
  );

  return (
    <DashboardLayout title="Créer un nouveau projet">
      <div className={styles.wizardContainer}>
        
        {/* Progress Bar */}
        <div className={styles.stepper}>
           {[1,2,3].map(st => (
              <div key={st} className={`${styles.stepIndicator} ${step >= st ? styles.stepActive : ''}`}>
                 <div className={styles.stepCircle}>{step > st ? <Check size={16}/> : st}</div>
                 <div className={styles.stepLabel}>
                    {st === 1 && "Infos Générales"}
                    {st === 2 && "Détails Projet"}
                    {st === 3 && "Offre & Équipe"}
                 </div>
              </div>
           ))}
        </div>

        {/* Wizard Form */}
        <form onSubmit={handleSubmit(onSubmit)} className={styles.wizardForm}>
           <AnimatePresence mode='wait'>
              {step === 1 && renderStep1()}
              {step === 2 && renderStep2()}
              {step === 3 && renderStep3()}
           </AnimatePresence>

           <div className={styles.wizardActions}>
             {step > 1 ? (
                <button type="button" onClick={handlePrev} className={styles.btnSecondary}><ChevronLeft size={16}/> Précédent</button>
             ) : (<div></div>)}

             {step < 3 ? (
                <button type="button" onClick={handleNext} className={styles.btnPrimary}>Suivant <ChevronRight size={16}/></button>
             ) : (
                <button type="submit" disabled={isSubmitting} className={styles.btnPrimarySubmit}>
                   {isSubmitting ? "Envoi en cours..." : "Soumettre pour validation"} 
                   {!isSubmitting && <ArrowRight size={16}/>}
                </button>
             )}
           </div>
        </form>

      </div>
    </DashboardLayout>
  );
};

export default CreerProjet;
