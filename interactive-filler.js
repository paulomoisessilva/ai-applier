// Interactive Filler Module
// Interactive modal for filling missing form fields

const InteractiveFiller = {
    /**
     * Show interactive modal to fill missing fields
     * @param {Array<Object>} emptyFields - Array of empty field info from FormReviewer
     * @param {Object} resumeData - Parsed resume data
     * @param {Object} userData - User data from storage
     * @param {string} language - Language code
     * @param {Function} onFill - Callback when field is filled (fieldInfo, value)
     * @param {Function} onComplete - Callback when all fields processed
     * @returns {Promise<void>}
     */
    async showInteractiveModal(emptyFields, resumeData, userData, language = 'en', onFill, onComplete) {
        const isPortuguese = language === 'pt';
        const t = I18n ? (key) => I18n.t(key) : (key) => key;

        // Filter to only required fields first, then optional
        const requiredFields = emptyFields.filter(f => f.required || f.field.required);
        const optionalFields = emptyFields.filter(f => !(f.required || f.field.required));
        
        // Process required fields first
        const fieldsToProcess = [...requiredFields, ...optionalFields].slice(0, 10); // Limit to 10 fields
        
        if (fieldsToProcess.length === 0) {
            if (onComplete) onComplete();
            return;
        }

        return new Promise((resolve) => {
            let currentFieldIndex = 0;
            let filledFields = [];
            let skippedFields = [];

            const showFieldModal = (index) => {
                if (index >= fieldsToProcess.length) {
                    // All fields processed
                    this.closeModal();
                    if (onComplete) {
                        onComplete({
                            filled: filledFields,
                            skipped: skippedFields
                        });
                    }
                    resolve();
                    return;
                }

                const fieldInfo = fieldsToProcess[index].field || fieldsToProcess[index];
                this.showFieldFillModal(fieldInfo, resumeData, userData, language, (value, action) => {
                    if (action === 'fill' && value) {
                        filledFields.push({ field: fieldInfo, value });
                        if (onFill) onFill(fieldInfo, value);
                    } else if (action === 'skip') {
                        skippedFields.push(fieldInfo);
                    }
                    // Move to next field
                    showFieldModal(index + 1);
                });
            };

            showFieldModal(0);
        });
    },

    /**
     * Show modal for a single field
     * @param {Object} fieldInfo - Field information from FormReviewer
     * @param {Object} resumeData - Parsed resume data
     * @param {Object} userData - User data
     * @param {string} language - Language code
     * @param {Function} callback - Callback (value, action) where action is 'fill' or 'skip'
     */
    showFieldFillModal(fieldInfo, resumeData, userData, language, callback) {
        const isPortuguese = language === 'pt';
        const t = I18n ? (key) => I18n.t(key) : (key) => key;

        // Close any existing modal
        this.closeModal();

        // Create modal
        const modal = document.createElement('div');
        modal.id = 'interactiveFillerModal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.7); z-index: 10001; display: flex;
            align-items: center; justify-content: center; font-family: sans-serif;
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            background: white; padding: 2rem; border-radius: 8px;
            max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        `;

        // Get field type and generate suggestions
        const suggestions = this.generateSuggestions(fieldInfo, resumeData, userData, language);
        const fieldType = this.getFieldType(fieldInfo);

        let html = `
            <h2 style="margin-top: 0; margin-bottom: 1rem;">${t('filler.title')}</h2>
            <div style="margin-bottom: 1.5rem;">
                <div style="font-weight: 600; color: #374151; margin-bottom: 0.5rem;">
                    ${t('filler.field')}: <span style="color: #6b7280;">${fieldInfo.label}</span>
                </div>
                ${fieldInfo.required ? '<div style="color: #ef4444; font-size: 0.875rem;">⚠️ ' + (isPortuguese ? 'Campo obrigatório' : 'Required field') + '</div>' : ''}
            </div>
        `;

        // Show suggestions based on field type
        if (fieldType === 'select' || fieldType === 'radio' || fieldType === 'dropdown') {
            // Multiple choice
            const options = this.extractOptions(fieldInfo.element);
            if (options && options.length > 0) {
                html += `
                    <div style="margin-bottom: 1.5rem;">
                        <div style="font-weight: 600; margin-bottom: 0.75rem;">${t('filler.suggestions')}:</div>
                        <div id="optionList" style="display: flex; flex-direction: column; gap: 0.5rem;">
                `;

                // Show suggested options first
                const suggestedOptions = this.matchOptionsWithSuggestions(options, suggestions);
                suggestedOptions.forEach(opt => {
                    html += `
                        <label style="display: flex; align-items: center; padding: 0.75rem; 
                            border: 2px solid #e5e7eb; border-radius: 6px; cursor: pointer;
                            transition: all 0.2s;" 
                            onmouseover="this.style.borderColor='#4f46e5'; this.style.backgroundColor='#eef2ff';"
                            onmouseout="this.style.borderColor='#e5e7eb'; this.style.backgroundColor='transparent';">
                            <input type="radio" name="fieldOption" value="${this.escapeHtml(opt.value)}" 
                                style="margin-right: 0.75rem;">
                            <span>${this.escapeHtml(opt.text)}</span>
                        </label>
                    `;
                });

                html += `
                        </div>
                    </div>
                    
                    <div style="margin-bottom: 1.5rem;">
                        <label style="display: flex; align-items: center; padding: 0.75rem; 
                            border: 2px solid #e5e7eb; border-radius: 6px; cursor: pointer;"
                            onmouseover="this.style.borderColor='#4f46e5';"
                            onmouseout="this.style.borderColor='#e5e7eb';">
                            <input type="radio" name="fieldOption" value="__custom__" 
                                style="margin-right: 0.75rem;">
                            <span>${t('filler.noneOfAbove')}</span>
                        </label>
                    </div>
                `;

                html += `
                    <div id="customInputSection" style="display: none; margin-bottom: 1.5rem;">
                        <label style="display: block; font-weight: 600; margin-bottom: 0.5rem;">
                            ${t('filler.customAnswer')}:
                        </label>
                        <input type="text" id="customInput" 
                            style="width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; 
                            border-radius: 6px; font-size: 1rem;" 
                            placeholder="${isPortuguese ? 'Digite sua resposta' : 'Type your answer'}">
                    </div>
                `;
            } else {
                // No options, show text input
                html += this.generateTextInputHtml(suggestions, language);
            }
        } else {
            // Text input or textarea
            html += this.generateTextInputHtml(suggestions, language, fieldInfo);
        }

        // Action buttons - always show Skip, but with warning for required fields
        html += `
            <div style="display: flex; gap: 0.75rem; margin-top: 1.5rem;">
                <button id="fillBtn" style="flex: 1; padding: 0.75rem; 
                    background: #4f46e5; color: white; border: none; border-radius: 6px; 
                    cursor: pointer; font-weight: 600; font-size: 1rem;">
                    ${t('button.fill')}
                </button>
                <button id="skipBtn" style="flex: 1; padding: 0.75rem; 
                    background: ${fieldInfo.required ? '#f59e0b' : '#6b7280'}; 
                    color: white; border: ${fieldInfo.required ? '2px solid #d97706' : 'none'}; 
                    border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 1rem;
                    position: relative;">
                    ${t('button.skip')}
                    ${fieldInfo.required ? '<span style="font-size: 0.75rem; margin-left: 0.25rem;">⚠️</span>' : ''}
                </button>
            </div>
            ${fieldInfo.required ? `
                <div style="margin-top: 0.5rem; padding: 0.5rem; background: #fef3c7; 
                    border: 1px solid #fcd34d; border-radius: 4px; font-size: 0.875rem; 
                    color: #92400e; text-align: center;">
                    ⚠️ ${isPortuguese ? 'Este campo é obrigatório, mas você pode pular' : 'This field is required, but you can skip it'}
                </div>
            ` : ''}
        `;

        content.innerHTML = html;
        modal.appendChild(content);
        document.body.appendChild(modal);

        // Setup event listeners
        const optionInputs = content.querySelectorAll('input[name="fieldOption"]');
        const customInputSection = content.querySelector('#customInputSection');
        const customInput = content.querySelector('#customInput');
        const fillBtn = content.querySelector('#fillBtn');
        const skipBtn = content.querySelector('#skipBtn');

        // Show custom input when "none of above" is selected
        optionInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                if (e.target.value === '__custom__' && customInputSection) {
                    customInputSection.style.display = 'block';
                    if (customInput) customInput.focus();
                } else if (customInputSection) {
                    customInputSection.style.display = 'none';
                }
            });
        });

        // Fill button
        fillBtn.addEventListener('click', () => {
            let value = '';

            // Check if option selected
            const selectedOption = content.querySelector('input[name="fieldOption"]:checked');
            if (selectedOption) {
                if (selectedOption.value === '__custom__' && customInput) {
                    value = customInput.value.trim();
                } else {
                    value = selectedOption.value;
                }
            } else if (customInput) {
                // Text input
                value = customInput.value.trim();
            } else if (content.querySelector('textarea')) {
                value = content.querySelector('textarea').value.trim();
            }

            if (value || !fieldInfo.required) {
                callback(value, 'fill');
            } else {
                alert(isPortuguese ? 'Por favor, preencha o campo ou pule.' : 'Please fill the field or skip.');
            }
        });

        // Skip button
        if (skipBtn) {
            skipBtn.addEventListener('click', () => {
                callback(null, 'skip');
            });
        }

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                callback(null, 'skip');
            }
        });

        // Focus first input
        setTimeout(() => {
            const firstInput = content.querySelector('input, textarea');
            if (firstInput) firstInput.focus();
        }, 100);
    },

    /**
     * Generate suggestions for a field
     * @param {Object} fieldInfo - Field information
     * @param {Object} resumeData - Parsed resume data
     * @param {Object} userData - User data
     * @param {string} language - Language code
     * @returns {Array<string>} Array of suggestions
     */
    generateSuggestions(fieldInfo, resumeData, userData, language) {
        const suggestions = [];
        const label = (fieldInfo.label || '').toLowerCase();
        const combinedText = `${label} ${fieldInfo.name || ''} ${fieldInfo.id || ''}`.toLowerCase();

        // Use resume data if available
        const personalInfo = resumeData?.personalInfo || {};
        const workExp = resumeData?.workExperience || [];
        const education = resumeData?.education || [];
        const skills = resumeData?.skills || {};

        // Match common fields
        if (combinedText.includes('cover letter') || combinedText.includes('carta') || combinedText.includes('motivation')) {
            // Will be handled separately with AI
            suggestions.push('AI-generated cover letter');
        } else if (combinedText.includes('summary') || combinedText.includes('resumo')) {
            if (personalInfo.summary) suggestions.push(personalInfo.summary);
            if (personalInfo.fullName) suggestions.push(`Professional summary for ${personalInfo.fullName}`);
        } else if (combinedText.includes('skill') || combinedText.includes('habilidad')) {
            if (skills.technical) suggestions.push(...skills.technical.slice(0, 5));
            if (skills.soft) suggestions.push(...skills.soft.slice(0, 3));
        } else if (combinedText.includes('experience') || combinedText.includes('experiência')) {
            workExp.slice(0, 3).forEach(exp => {
                if (exp.description) suggestions.push(exp.description.substring(0, 100));
            });
        } else if (combinedText.includes('education') || combinedText.includes('educação')) {
            education.slice(0, 2).forEach(edu => {
                const desc = `${edu.degree} in ${edu.field} from ${edu.school}`;
                suggestions.push(desc);
            });
        }

        // Add userData fallback
        if (suggestions.length === 0 && userData) {
            if (userData.additionalInfo) suggestions.push(userData.additionalInfo.substring(0, 200));
        }

        return suggestions.slice(0, 5);
    },

    /**
     * Get field type
     * @param {Object} fieldInfo - Field information
     * @returns {string} Field type
     */
    getFieldType(fieldInfo) {
        const el = fieldInfo.element;
        if (!el) return 'text';

        const tagName = el.tagName.toLowerCase();
        const type = el.type ? el.type.toLowerCase() : '';
        const role = el.getAttribute('role');

        if (tagName === 'select') return 'select';
        if (type === 'radio') return 'radio';
        if (type === 'checkbox') return 'checkbox';
        if (role === 'combobox' || role === 'listbox') return 'dropdown';
        if (tagName === 'textarea') return 'textarea';
        return 'text';
    },

    /**
     * Extract options from select/dropdown
     * @param {HTMLElement} element - Form element
     * @returns {Array<Object>} Array of {value, text}
     */
    extractOptions(element) {
        if (!element) return null;

        const tagName = element.tagName.toLowerCase();
        if (tagName === 'select') {
            return Array.from(element.options).map(opt => ({
                value: opt.value,
                text: opt.text.trim()
            })).filter(opt => opt.text && opt.value);
        }

        // For other types, return null (will use text input)
        return null;
    },

    /**
     * Match options with suggestions
     * @param {Array<Object>} options - Available options
     * @param {Array<string>} suggestions - AI suggestions
     * @returns {Array<Object>} Sorted options with matches first
     */
    matchOptionsWithSuggestions(options, suggestions) {
        // Simple matching - prioritize options that contain suggestion keywords
        const scored = options.map(opt => {
            let score = 0;
            const optLower = opt.text.toLowerCase();
            suggestions.forEach(sugg => {
                const suggWords = sugg.toLowerCase().split(/\s+/);
                suggWords.forEach(word => {
                    if (word.length > 3 && optLower.includes(word)) {
                        score += 1;
                    }
                });
            });
            return { ...opt, score };
        });

        return scored.sort((a, b) => b.score - a.score);
    },

    /**
     * Generate HTML for text input
     * @param {Array<string>} suggestions - Suggestions
     * @param {string} language - Language code
     * @param {Object} fieldInfo - Field information
     * @returns {string} HTML string
     */
    generateTextInputHtml(suggestions, language, fieldInfo = null) {
        const isPortuguese = language === 'pt';
        const isTextarea = fieldInfo && (fieldInfo.element?.tagName.toLowerCase() === 'textarea' || 
                          (fieldInfo.label || '').toLowerCase().includes('letter') ||
                          (fieldInfo.label || '').toLowerCase().includes('carta'));

        let html = '';

        if (suggestions.length > 0) {
            html += `
                <div style="margin-bottom: 1rem;">
                    <div style="font-weight: 600; margin-bottom: 0.5rem; color: #6b7280; font-size: 0.875rem;">
                        ${I18n?.t('filler.suggestions') || 'Suggestions'}:
                    </div>
                    <div style="background: #f3f4f6; padding: 0.75rem; border-radius: 6px; 
                        font-size: 0.875rem; color: #374151; line-height: 1.6;">
                        ${suggestions.slice(0, 3).map(s => `• ${this.escapeHtml(s.substring(0, 100))}`).join('<br>')}
                    </div>
                </div>
            `;
        }

        if (isTextarea) {
            html += `
                <textarea id="customInput" 
                    style="width: 100%; min-height: 150px; padding: 0.75rem; 
                    border: 1px solid #d1d5db; border-radius: 6px; font-size: 1rem;
                    font-family: inherit; resize: vertical;" 
                    placeholder="${isPortuguese ? 'Digite sua resposta aqui...' : 'Type your answer here...'}"></textarea>
            `;
        } else {
            html += `
                <input type="text" id="customInput" 
                    style="width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; 
                    border-radius: 6px; font-size: 1rem;" 
                    placeholder="${isPortuguese ? 'Digite sua resposta' : 'Type your answer'}">
            `;
        }

        return html;
    },

    /**
     * Escape HTML
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Close modal
     */
    closeModal() {
        const existing = document.getElementById('interactiveFillerModal');
        if (existing) {
            document.body.removeChild(existing);
        }
    }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = InteractiveFiller;
}

