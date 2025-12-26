// Internationalization Module
// Provides translation support for Portuguese and English

const I18n = {
    // Translation dictionary
    translations: {
        pt: {
            // Popup UI
            'app.title': 'Hired Always Profile',
            'section.personal': 'Informações Pessoais',
            'section.demographic': 'Informações Demográficas (Opcional)',
            'section.workAuth': 'Autorização de Trabalho',
            'section.resume': 'Currículo e Informações',
            'section.apiConfig': 'Configuração da API',
            
            // Form fields
            'field.firstName': 'Nome',
            'field.lastName': 'Sobrenome',
            'field.pronouns': 'Pronomes (ex: ela/dela)',
            'field.email': 'Email',
            'field.phone': 'Telefone',
            'field.address': 'Endereço',
            'field.city': 'Cidade',
            'field.state': 'Estado/Província',
            'field.zipCode': 'CEP/Código Postal',
            'field.country': 'País',
            'field.linkedin': 'URL do LinkedIn',
            'field.portfolio': 'URL do Portfólio/Site',
            'field.gender': 'Gênero',
            'field.hispanic': 'Você é hispânico ou latino?',
            'field.race': 'Raça / Etnia',
            'field.veteran': 'Status de Veterano',
            'field.disability': 'Status de Deficiência',
            'field.citizenship': 'Você é cidadão dos EUA ou autorizado a trabalhar nos EUA?',
            'field.sponsorship': 'Você requer ou requererá patrocínio de visto?',
            'field.resume': 'Fazer upload do Currículo/CV (.pdf, .docx, .txt)',
            'field.additionalInfo': 'Principais Habilidades / Informações Adicionais',
            'field.coverLetter': 'Carta de Apresentação (opcional - será usada ao invés da gerada por IA)',
            'field.googleApiKey': 'Chave da API do Google AI',
            'field.apiKeyHelp': 'Obtenha sua chave gratuita em',
            
            // Buttons
            'button.save': 'Salvar Informações',
            'button.autofill': 'Preencher Página',
            'button.viewTracker': 'Ver Rastreador de Aplicações',
            'button.parseResume': 'Preencher automaticamente do Currículo',
            'button.viewJson': 'Ver/Editar JSON do Currículo',
            'button.close': 'Fechar',
            'button.cancel': 'Cancelar',
            'button.confirm': 'Confirmar',
            'button.skip': 'Pular',
            'button.fill': 'Preencher',
            
            // Status messages
            'status.saving': 'Salvando...',
            'status.saved': 'Informações salvas!',
            'status.autofillComplete': 'Preenchimento completo! Salvando no rastreador...',
            'status.parsing': 'Analisando currículo...',
            'status.parsed': 'Currículo analisado!',
            'status.apiKeyRequired': 'Chave da API não configurada!',
            
            // Messages
            'msg.resumeUploadHelp': 'Para melhores resultados, faça upload de uma versão .txt do seu currículo.',
            'msg.demographicOptional': 'Estes campos são opcionais e serão usados apenas para preencher questões EEOC/demográficas em formulários de candidatura.',
            'msg.workAuthHelp': 'Estas preferências ajudam a responder questões de cidadania e patrocínio de visto em formulários de candidatura.',
            'msg.freeForever': '✓ 100% GRATUITO Para Sempre',
            
            // Review modal
            'review.title': 'Revisão do Formulário',
            'review.totalFields': 'Total de campos',
            'review.filled': 'Preenchidos',
            'review.empty': 'Vazios',
            'review.errors': 'Erros (Campos obrigatórios vazios)',
            'review.warnings': 'Avisos (Campos opcionais vazios)',
            'review.completion': 'Completude',
            
            // Interactive filler
            'filler.title': 'Preencher Campos Faltantes',
            'filler.field': 'Campo',
            'filler.suggestions': 'Sugestões',
            'filler.customAnswer': 'Resposta personalizada',
            'filler.noneOfAbove': 'Nenhuma das opções acima',
            'filler.fillThis': 'Preencher este campo',
            'filler.skipThis': 'Pular este campo',
            
            // Custom data modal
            'custom.title': 'Informações Customizadas para esta Empresa',
            'custom.notes': 'Notas específicas',
            'custom.notesHelp': 'Informações extras que você quer mencionar ao aplicar para esta empresa',
            'custom.save': 'Salvar e Continuar',
            'custom.dontAskAgain': 'Não perguntar novamente para esta empresa'
        },
        
        en: {
            // Popup UI
            'app.title': 'Hired Always Profile',
            'section.personal': 'Personal Information',
            'section.demographic': 'Demographic Information (Optional)',
            'section.workAuth': 'Work Authorization',
            'section.resume': 'Resume & Information',
            'section.apiConfig': 'API Configuration',
            
            // Form fields
            'field.firstName': 'First Name',
            'field.lastName': 'Last Name',
            'field.pronouns': 'Pronouns (e.g., she/her)',
            'field.email': 'Email',
            'field.phone': 'Phone',
            'field.address': 'Address',
            'field.city': 'City',
            'field.state': 'State/Province',
            'field.zipCode': 'Zip/Postal Code',
            'field.country': 'Country',
            'field.linkedin': 'LinkedIn URL',
            'field.portfolio': 'Portfolio/Website URL',
            'field.gender': 'Gender',
            'field.hispanic': 'Are you Hispanic or Latino?',
            'field.race': 'Race / Ethnicity',
            'field.veteran': 'Veteran Status',
            'field.disability': 'Disability Status',
            'field.citizenship': 'Are you a U.S. citizen or authorized to work in the U.S.?',
            'field.sponsorship': 'Do you now or will you in the future require visa sponsorship?',
            'field.resume': 'Upload Resume/CV (.pdf, .docx, .txt)',
            'field.additionalInfo': 'Key Skills / Additional Info',
            'field.coverLetter': 'Cover Letter (optional - will be used instead of AI-generated)',
            'field.googleApiKey': 'Google AI API Key',
            'field.apiKeyHelp': 'Get your free key from',
            
            // Buttons
            'button.save': 'Save Information',
            'button.autofill': 'Autofill Page',
            'button.viewTracker': 'View Application Tracker',
            'button.parseResume': 'Auto-fill from Resume',
            'button.viewJson': 'View/Edit Resume JSON',
            'button.close': 'Close',
            'button.cancel': 'Cancel',
            'button.confirm': 'Confirm',
            'button.skip': 'Skip',
            'button.fill': 'Fill',
            
            // Status messages
            'status.saving': 'Saving...',
            'status.saved': 'Information saved!',
            'status.autofillComplete': 'Autofill complete! Saving to tracker...',
            'status.parsing': 'Parsing resume...',
            'status.parsed': 'Resume parsed!',
            'status.apiKeyRequired': 'API Key not configured!',
            
            // Messages
            'msg.resumeUploadHelp': 'For best results, upload a .txt version of your resume.',
            'msg.demographicOptional': 'These fields are optional and will only be used to autofill EEOC/demographic questions on job applications.',
            'msg.workAuthHelp': 'These preferences help answer citizenship and visa sponsorship questions on job applications.',
            'msg.freeForever': '✓ 100% FREE Forever',
            
            // Review modal
            'review.title': 'Form Review',
            'review.totalFields': 'Total fields',
            'review.filled': 'Filled',
            'review.empty': 'Empty',
            'review.errors': 'Errors (Required fields empty)',
            'review.warnings': 'Warnings (Optional fields empty)',
            'review.completion': 'Completion',
            
            // Interactive filler
            'filler.title': 'Fill Missing Fields',
            'filler.field': 'Field',
            'filler.suggestions': 'Suggestions',
            'filler.customAnswer': 'Custom answer',
            'filler.noneOfAbove': 'None of the above',
            'filler.fillThis': 'Fill this field',
            'filler.skipThis': 'Skip this field',
            
            // Custom data modal
            'custom.title': 'Custom Information for this Company',
            'custom.notes': 'Specific notes',
            'custom.notesHelp': 'Extra information you want to mention when applying to this company',
            'custom.save': 'Save and Continue',
            'custom.dontAskAgain': "Don't ask again for this company"
        }
    },

    // Current language (default to browser language)
    currentLang: 'en',

    /**
     * Initialize i18n with language detection
     */
    async init() {
        this.currentLang = LanguageDetector ? LanguageDetector.getBrowserLanguage() : 'en';
        console.log('I18n: Initialized with language:', this.currentLang);
    },

    /**
     * Get translation for a key
     * @param {string} key - Translation key
     * @param {Object} params - Parameters to replace in translation
     * @returns {string} Translated text
     */
    t(key, params = {}) {
        const translation = this.translations[this.currentLang]?.[key] || 
                          this.translations['en'][key] || 
                          key;
        
        // Replace parameters {param}
        let result = translation;
        for (const [paramKey, paramValue] of Object.entries(params)) {
            result = result.replace(new RegExp(`{${paramKey}}`, 'g'), paramValue);
        }
        
        return result;
    },

    /**
     * Set language
     * @param {'pt'|'en'} lang - Language code
     */
    setLanguage(lang) {
        if (lang === 'pt' || lang === 'en') {
            this.currentLang = lang;
        }
    },

    /**
     * Get current language
     * @returns {'pt'|'en'} Current language
     */
    getLanguage() {
        return this.currentLang;
    },

    /**
     * Translate all elements with data-i18n attribute
     */
    translatePage() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(el => {
            const key = el.getAttribute('data-i18n');
            const translated = this.t(key);
            
            if (el.tagName === 'INPUT' && el.type !== 'submit' && el.type !== 'button') {
                // For input fields, set placeholder if exists, otherwise value
                if (el.hasAttribute('placeholder') || !el.value) {
                    el.placeholder = translated;
                }
            } else if (el.tagName === 'BUTTON' || el.tagName === 'INPUT' && (el.type === 'submit' || el.type === 'button')) {
                el.textContent = translated;
            } else {
                el.textContent = translated;
            }
        });
    }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = I18n;
}

