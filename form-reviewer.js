// Form Reviewer Module
// Reviews filled forms and generates reports

const FormReviewer = {
    /**
     * Discover all form elements on the page
     * (Reuses logic from autofillPage, but as a standalone function)
     * @returns {Array<HTMLElement>} Array of form elements
     */
    discoverFormElements() {
        const selectors = [
            'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"])',
            'textarea',
            'select',
            '[role="textbox"]',
            '[role="combobox"]',
            '[role="listbox"]',
            '[role="radiogroup"] input[type="radio"]',
            '[role="group"] input[type="checkbox"]',
            '[contenteditable="true"]',
            'button[aria-haspopup]',
            'button[aria-expanded]',
            '[data-testid*="input"]',
            '[data-testid*="field"]',
            '[name]:not([type="hidden"])',
            '[placeholder]',
            '[class*="input"]',
            '[class*="field"]',
            '[class*="TextField"]',
            '.MuiTextField-root input',
            '.MuiTextArea-root textarea',
            '.form-control',
            '.form-select'
        ];

        const elements = new Set();
        selectors.forEach(selector => {
            try {
                document.querySelectorAll(selector).forEach(el => {
                    if (el.offsetParent !== null || el.offsetWidth > 0 || el.offsetHeight > 0) {
                        elements.add(el);
                    }
                });
            } catch (e) {
                // Skip invalid selectors
            }
        });

        return Array.from(elements);
    },

    /**
     * Get field label/description
     * @param {HTMLElement} el - Form element
     * @returns {string} Field label
     */
    getFieldLabel(el) {
        // Try label[for] association
        const id = el.id;
        if (id) {
            const label = document.querySelector(`label[for="${id}"]`);
            if (label) {
                const text = label.textContent.trim();
                if (text) return text;
            }
        }

        // Try aria-label
        const ariaLabel = el.getAttribute('aria-label');
        if (ariaLabel) return ariaLabel.trim();

        // Try aria-labelledby
        const ariaLabelledBy = el.getAttribute('aria-labelledby');
        if (ariaLabelledBy) {
            const labelEl = document.getElementById(ariaLabelledBy);
            if (labelEl) {
                const text = labelEl.textContent.trim();
                if (text) return text;
            }
        }

        // Try placeholder
        if (el.placeholder) return el.placeholder.trim();

        // Try finding label in parent
        const parent = el.closest('div, fieldset, section, form, li');
        if (parent) {
            const labelEl = parent.querySelector('label, span[class*="label"], div[class*="label"], .label');
            if (labelEl) {
                const text = labelEl.textContent.trim();
                if (text && text.length < 100) return text;
            }
        }

        // Try previous sibling
        let prevSibling = el.previousElementSibling;
        if (prevSibling) {
            const text = prevSibling.textContent.trim();
            if (text && text.length < 100 && !text.includes('\n')) return text;
        }

        // Fallback to name or id
        return el.name || el.id || el.className || 'Unknown Field';
    },

    /**
     * Get field value
     * @param {HTMLElement} el - Form element
     * @returns {string} Field value
     */
    getFieldValue(el) {
        const tagName = el.tagName.toLowerCase();
        const type = el.type ? el.type.toLowerCase() : '';

        if (tagName === 'select') {
            const selectedOption = el.options[el.selectedIndex];
            return selectedOption ? selectedOption.text.trim() : '';
        }

        if (type === 'checkbox' || type === 'radio') {
            return el.checked ? 'Yes' : '';
        }

        if (tagName === 'textarea' || tagName === 'input') {
            return el.value ? el.value.trim() : '';
        }

        // Contenteditable
        if (el.contentEditable === 'true') {
            return el.textContent ? el.textContent.trim() : '';
        }

        // Button-based dropdowns
        if (tagName === 'button') {
            return el.textContent ? el.textContent.trim() : '';
        }

        return '';
    },

    /**
     * Check if field is required
     * @param {HTMLElement} el - Form element
     * @returns {boolean} True if required
     */
    isFieldRequired(el) {
        return el.hasAttribute('required') || 
               el.getAttribute('aria-required') === 'true' ||
               el.classList.contains('required') ||
               (el.getAttribute('class') || '').includes('required');
    },

    /**
     * Check if field is visible
     * @param {HTMLElement} el - Form element
     * @returns {boolean} True if visible
     */
    isFieldVisible(el) {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && 
               style.visibility !== 'hidden' && 
               el.offsetParent !== null &&
               el.offsetWidth > 0 &&
               el.offsetHeight > 0;
    },

    /**
     * Review filled form
     * @returns {Promise<Object>} Review report
     */
    async reviewFilledForm() {
        // Wait a bit for dynamic content
        await new Promise(resolve => setTimeout(resolve, 500));

        const elements = this.discoverFormElements();
        const review = {
            totalFields: 0,
            filledFields: [],
            emptyFields: [],
            requiredFields: [],
            errors: [],
            warnings: [],
            completionPercentage: 0,
            timestamp: new Date().toISOString()
        };

        for (const el of elements) {
            // Skip hidden/disabled fields
            if (!this.isFieldVisible(el) || el.disabled || el.readOnly) {
                continue;
            }

            // Skip buttons that are submit/reset/actions
            if (el.tagName.toLowerCase() === 'button') {
                const buttonText = (el.textContent || '').toLowerCase();
                if (buttonText.includes('submit') || 
                    buttonText.includes('apply') || 
                    buttonText.includes('upload') ||
                    buttonText.includes('attach') ||
                    buttonText.includes('remove') ||
                    buttonText.includes('delete')) {
                    continue;
                }
            }

            review.totalFields++;

            const fieldInfo = {
                element: el,
                type: el.tagName.toLowerCase(),
                inputType: el.type || '',
                label: this.getFieldLabel(el),
                value: this.getFieldValue(el),
                required: this.isFieldRequired(el),
                id: el.id || '',
                name: el.name || '',
                selector: this.getElementSelector(el)
            };

            if (fieldInfo.required) {
                review.requiredFields.push(fieldInfo);
            }

            // Check if field has meaningful value
            const hasValue = fieldInfo.value && 
                           fieldInfo.value.trim() !== '' &&
                           fieldInfo.value.trim() !== 'Select' &&
                           fieldInfo.value.trim() !== 'Choose' &&
                           fieldInfo.value.trim() !== 'Please select' &&
                           fieldInfo.value.trim() !== '-- Select --' &&
                           fieldInfo.value.trim() !== '--' &&
                           fieldInfo.value.trim() !== '-';

            if (hasValue) {
                review.filledFields.push(fieldInfo);
            } else {
                review.emptyFields.push(fieldInfo);
                
                if (fieldInfo.required) {
                    review.errors.push({
                        field: fieldInfo,
                        message: `Required field empty: ${fieldInfo.label}`
                    });
                } else {
                    review.warnings.push({
                        field: fieldInfo,
                        message: `Optional field not filled: ${fieldInfo.label}`
                    });
                }
            }
        }

        // Calculate completion percentage
        if (review.totalFields > 0) {
            review.completionPercentage = Math.round(
                (review.filledFields.length / review.totalFields) * 100
            );
        }

        // Calculate required fields completion
        if (review.requiredFields.length > 0) {
            const filledRequired = review.requiredFields.filter(f => {
                const value = this.getFieldValue(f.element);
                return value && value.trim() !== '';
            }).length;
            review.requiredFieldsFilled = filledRequired === review.requiredFields.length;
            review.requiredFieldsCompletion = Math.round(
                (filledRequired / review.requiredFields.length) * 100
            );
        } else {
            review.requiredFieldsFilled = true;
            review.requiredFieldsCompletion = 100;
        }

        console.log('FormReviewer: Review complete', {
            total: review.totalFields,
            filled: review.filledFields.length,
            empty: review.emptyFields.length,
            errors: review.errors.length,
            completion: review.completionPercentage + '%'
        });

        return review;
    },

    /**
     * Get CSS selector for element (for tracking)
     * @param {HTMLElement} el - Element
     * @returns {string} CSS selector
     */
    getElementSelector(el) {
        if (el.id) return `#${el.id}`;
        if (el.name) return `[name="${el.name}"]`;
        if (el.className) {
            const classes = el.className.split(' ').filter(c => c).slice(0, 2);
            if (classes.length > 0) {
                return `.${classes.join('.')}`;
            }
        }
        return el.tagName.toLowerCase();
    },

    /**
     * Show review report in a modal
     * @param {Object} review - Review report
     * @param {string} language - Language code
     */
    showReviewReport(review, language = 'en') {
        const isPortuguese = language === 'pt';
        const t = I18n ? (key) => I18n.t(key) : (key) => key;

        // Create modal
        const modal = document.createElement('div');
        modal.id = 'formReviewModal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.7); z-index: 10000; display: flex;
            align-items: center; justify-content: center; font-family: sans-serif;
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            background: white; padding: 2rem; border-radius: 8px;
            max-width: 600px; max-height: 80vh; overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        `;

        const completionColor = review.completionPercentage >= 90 ? '#10b981' : 
                                review.completionPercentage >= 70 ? '#f59e0b' : '#ef4444';

        let html = `
            <h2 style="margin-top: 0;">${t('review.title')}</h2>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
                <div style="padding: 1rem; background: #f3f4f6; border-radius: 6px;">
                    <div style="font-size: 2rem; font-weight: bold; color: ${completionColor};">
                        ${review.completionPercentage}%
                    </div>
                    <div style="color: #6b7280; font-size: 0.875rem;">${t('review.completion')}</div>
                </div>
                <div style="padding: 1rem; background: #f3f4f6; border-radius: 6px;">
                    <div style="font-size: 1.5rem; font-weight: bold;">${review.totalFields}</div>
                    <div style="color: #6b7280; font-size: 0.875rem;">${t('review.totalFields')}</div>
                </div>
                <div style="padding: 1rem; background: #ecfdf5; border-radius: 6px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #10b981;">${review.filledFields.length}</div>
                    <div style="color: #6b7280; font-size: 0.875rem;">${t('review.filled')}</div>
                </div>
                <div style="padding: 1rem; background: #fef3c7; border-radius: 6px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #f59e0b;">${review.emptyFields.length}</div>
                    <div style="color: #6b7280; font-size: 0.875rem;">${t('review.empty')}</div>
                </div>
            </div>
        `;

        if (review.errors.length > 0) {
            html += `
                <h3 style="color: #ef4444; margin-top: 1.5rem;">❌ ${t('review.errors')}</h3>
                <ul style="list-style: none; padding: 0;">
                    ${review.errors.slice(0, 10).map(e => `
                        <li style="padding: 0.5rem; margin-bottom: 0.5rem; background: #fee2e2; border-radius: 4px;">
                            ${e.message}
                        </li>
                    `).join('')}
                </ul>
            `;
        }

        if (review.warnings.length > 0) {
            html += `
                <h3 style="color: #f59e0b; margin-top: 1.5rem;">⚠️ ${t('review.warnings')}</h3>
                <ul style="list-style: none; padding: 0;">
                    ${review.warnings.slice(0, 10).map(w => `
                        <li style="padding: 0.5rem; margin-bottom: 0.5rem; background: #fef3c7; border-radius: 4px;">
                            ${w.message}
                        </li>
                    `).join('')}
                </ul>
            `;
        }

        html += `
            <button id="closeReviewBtn" style="margin-top: 1.5rem; padding: 0.75rem 1.5rem; 
                background: #4f46e5; color: white; border: none; border-radius: 6px; 
                cursor: pointer; font-weight: 600; width: 100%;">
                ${t('button.close')}
            </button>
        `;

        content.innerHTML = html;
        modal.appendChild(content);
        document.body.appendChild(modal);

        // Close button handler
        content.querySelector('#closeReviewBtn').onclick = () => {
            document.body.removeChild(modal);
        };

        // Close on background click
        modal.onclick = (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        };
    }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FormReviewer;
}

