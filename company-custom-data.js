// Company Custom Data Module
// Manages custom data per company/domain

const CompanyCustomData = {
    /**
     * Extract domain from URL
     * @param {string} url - Full URL
     * @returns {string} Domain name
     */
    extractDomain(url) {
        try {
            const urlObj = new URL(url);
            return urlObj.hostname.replace('www.', '');
        } catch (e) {
            // Fallback if URL parsing fails
            const match = url.match(/https?:\/\/(?:www\.)?([^\/]+)/);
            return match ? match[1].replace('www.', '') : url;
        }
    },

    /**
     * Save custom data for a company
     * @param {string} companyUrl - Company URL
     * @param {Object} customData - Custom data to save
     * @returns {Promise<void>}
     */
    async saveCompanyData(companyUrl, customData) {
        return new Promise((resolve, reject) => {
            chrome.storage.local.get(['companyCustomData'], (result) => {
                if (chrome.runtime.lastError) {
                    reject(chrome.runtime.lastError);
                    return;
                }

                const companyData = result.companyCustomData || {};
                const domain = this.extractDomain(companyUrl);
                
                companyData[domain] = {
                    ...customData,
                    lastUpdated: new Date().toISOString(),
                    domain: domain
                };

                chrome.storage.local.set({ companyCustomData: companyData }, () => {
                    if (chrome.runtime.lastError) {
                        reject(chrome.runtime.lastError);
                    } else {
                        console.log('CompanyCustomData: Saved data for', domain);
                        resolve();
                    }
                });
            });
        });
    },

    /**
     * Get custom data for a company
     * @param {string} companyUrl - Company URL
     * @returns {Promise<Object|null>} Custom data or null
     */
    async getCompanyData(companyUrl) {
        return new Promise((resolve) => {
            chrome.storage.local.get(['companyCustomData'], (result) => {
                if (chrome.runtime.lastError) {
                    console.error('CompanyCustomData: Error getting data:', chrome.runtime.lastError);
                    resolve(null);
                    return;
                }

                const companyData = result.companyCustomData || {};
                const domain = this.extractDomain(companyUrl);
                const data = companyData[domain] || null;
                
                console.log('CompanyCustomData: Retrieved data for', domain, data ? 'found' : 'not found');
                resolve(data);
            });
        });
    },

    /**
     * Get all saved companies
     * @returns {Promise<Object>} All company data
     */
    async getAllCompanies() {
        return new Promise((resolve) => {
            chrome.storage.local.get(['companyCustomData'], (result) => {
                if (chrome.runtime.lastError) {
                    console.error('CompanyCustomData: Error getting all companies:', chrome.runtime.lastError);
                    resolve({});
                    return;
                }

                resolve(result.companyCustomData || {});
            });
        });
    },

    /**
     * Check if company should be asked for custom data
     * @param {string} companyUrl - Company URL
     * @returns {Promise<boolean>} True if should ask
     */
    async shouldAskForCustomData(companyUrl) {
        const data = await this.getCompanyData(companyUrl);
        // Ask if no data exists or if user hasn't set "don't ask again"
        return !data || !data.dontAskAgain;
    },

    /**
     * Mark company as "don't ask again"
     * @param {string} companyUrl - Company URL
     * @returns {Promise<void>}
     */
    async setDontAskAgain(companyUrl) {
        const existingData = await this.getCompanyData(companyUrl) || {};
        await this.saveCompanyData(companyUrl, {
            ...existingData,
            dontAskAgain: true
        });
    },

    /**
     * Delete custom data for a company
     * @param {string} companyUrl - Company URL
     * @returns {Promise<void>}
     */
    async deleteCompanyData(companyUrl) {
        return new Promise((resolve, reject) => {
            chrome.storage.local.get(['companyCustomData'], (result) => {
                if (chrome.runtime.lastError) {
                    reject(chrome.runtime.lastError);
                    return;
                }

                const companyData = result.companyCustomData || {};
                const domain = this.extractDomain(companyUrl);
                delete companyData[domain];

                chrome.storage.local.set({ companyCustomData: companyData }, () => {
                    if (chrome.runtime.lastError) {
                        reject(chrome.runtime.lastError);
                    } else {
                        console.log('CompanyCustomData: Deleted data for', domain);
                        resolve();
                    }
                });
            });
        });
    }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CompanyCustomData;
}

