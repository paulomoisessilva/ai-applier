// Language Detection Module
// Detects page language (Portuguese/English) for contextual autofill

const LanguageDetector = {
    /**
     * Detect language from various sources
     * @returns {Promise<'pt'|'en'>} Detected language code
     */
    async detectLanguage() {
        try {
            // Method 1: HTML lang attribute
            const htmlLang = document.documentElement.lang || document.documentElement.getAttribute('xml:lang');
            if (htmlLang) {
                const lang = htmlLang.toLowerCase().substring(0, 2);
                if (lang === 'pt' || lang === 'en') {
                    console.log('LanguageDetector: Detected from HTML lang:', lang);
                    return lang;
                }
            }

            // Method 2: Navigator language
            const navLang = navigator.language || navigator.userLanguage;
            if (navLang) {
                const lang = navLang.toLowerCase().substring(0, 2);
                if (lang === 'pt' || lang === 'en') {
                    console.log('LanguageDetector: Detected from navigator:', lang);
                    return lang;
                }
            }

            // Method 3: URL patterns
            const url = window.location.href.toLowerCase();
            if (url.includes('.com.br') || url.includes('.pt/') || url.includes('/pt/') || url.includes('/pt-')) {
                console.log('LanguageDetector: Detected from URL (Portuguese pattern)');
                return 'pt';
            }
            if (url.includes('.com') || url.includes('.org') || url.includes('.net')) {
                // Could be either, but check other signals
            }

            // Method 4: Analyze page text content (sample)
            const pageText = this.samplePageText();
            const ptIndicators = this.countPortugueseIndicators(pageText);
            const enIndicators = this.countEnglishIndicators(pageText);

            if (ptIndicators > enIndicators * 1.5) {
                console.log('LanguageDetector: Detected from text analysis (Portuguese)');
                return 'pt';
            }
            if (enIndicators > ptIndicators * 1.5) {
                console.log('LanguageDetector: Detected from text analysis (English)');
                return 'en';
            }

            // Fallback: Default to English
            console.log('LanguageDetector: Could not detect, defaulting to English');
            return 'en';
        } catch (error) {
            console.error('LanguageDetector: Error detecting language:', error);
            return 'en'; // Safe fallback
        }
    },

    /**
     * Sample text from the page for analysis
     * @returns {string} Sampled text
     */
    samplePageText() {
        const selectors = [
            'h1', 'h2', 'h3',
            'p', 'span', 'div[class*="description"]',
            'label', 'button', 'input[placeholder]'
        ];

        let text = '';
        const maxElements = 50;
        let count = 0;

        for (const selector of selectors) {
            if (count >= maxElements) break;
            
            try {
                const elements = document.querySelectorAll(selector);
                for (const el of Array.from(elements).slice(0, 20)) {
                    if (count >= maxElements) break;
                    const textContent = el.textContent || el.innerText || el.placeholder || '';
                    if (textContent.trim().length > 10) {
                        text += ' ' + textContent.substring(0, 200);
                        count++;
                    }
                }
            } catch (e) {
                // Skip invalid selectors
            }
        }

        return text.substring(0, 2000); // Limit sample size
    },

    /**
     * Count Portuguese language indicators
     * @param {string} text - Text to analyze
     * @returns {number} Count of Portuguese indicators
     */
    countPortugueseIndicators(text) {
        const lowerText = text.toLowerCase();
        const ptWords = [
            'aplicar', 'candidato', 'empresa', 'vaga', 'emprego',
            'experiência', 'educação', 'formação', 'habilidades',
            'nome', 'email', 'telefone', 'endereço', 'cidade',
            'português', 'brasileiro', 'brasil',
            'você', 'seu', 'sua', 'nome completo',
            'carta de apresentação', 'curriculum', 'currículo'
        ];

        let count = 0;
        for (const word of ptWords) {
            if (lowerText.includes(word)) {
                count++;
            }
        }

        return count;
    },

    /**
     * Count English language indicators
     * @param {string} text - Text to analyze
     * @returns {number} Count of English indicators
     */
    countEnglishIndicators(text) {
        const lowerText = text.toLowerCase();
        const enWords = [
            'apply', 'candidate', 'company', 'job', 'position',
            'experience', 'education', 'skills', 'abilities',
            'name', 'email', 'phone', 'address', 'city',
            'english', 'united states', 'usa',
            'you', 'your', 'full name',
            'cover letter', 'resume', 'cv'
        ];

        let count = 0;
        for (const word of enWords) {
            if (lowerText.includes(word)) {
                count++;
            }
        }

        return count;
    },

    /**
     * Detect browser language (for popup/extension UI)
     * @returns {'pt'|'en'} Browser language
     */
    getBrowserLanguage() {
        try {
            const lang = (navigator.language || navigator.userLanguage || 'en').toLowerCase().substring(0, 2);
            return lang === 'pt' ? 'pt' : 'en';
        } catch (e) {
            return 'en';
        }
    }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LanguageDetector;
}

