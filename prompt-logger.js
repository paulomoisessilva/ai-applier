// Prompt Logger Module
// Captures and stores all AI prompts and responses for debugging and analysis

const PromptLogger = {
    sessionId: null,
    startTime: null,
    logs: [],
    maxLogs: 1000, // Limit to prevent memory issues

    /**
     * Initialize a new logging session
     */
    init() {
        this.sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        this.startTime = new Date().toISOString();
        this.logs = [];
        console.log('📝 PromptLogger initialized:', this.sessionId);
    },

    /**
     * Log a prompt and its response
     * @param {Object} data - Prompt and response data
     */
    logPrompt(data) {
        console.log('📝 PromptLogger.logPrompt called!');
        console.log('📝 Current logs count:', this.logs.length);
        console.log('📝 Data received:', {
            hasField: !!data.field,
            hasSystemPrompt: !!data.systemPrompt,
            hasUserPrompt: !!data.userPrompt,
            fullPromptLength: data.fullPrompt?.length || 0
        });
        
        if (this.logs.length >= this.maxLogs) {
            // Remove oldest logs if limit reached
            this.logs.shift();
            console.log('📝 Removed oldest log (max logs reached)');
        }

        const logEntry = {
            id: `prompt-${this.logs.length + 1}`,
            timestamp: new Date().toISOString(),
            field: data.field || null,
            prompt: {
                system: data.systemPrompt || '',
                user: data.userPrompt || '',
                full: data.fullPrompt || '',
                contextSize: data.contextSize || 0,
                contextKeys: data.contextKeys || []
            },
            response: {
                text: data.aiResponse || '',
                timeMs: data.responseTime || 0,
                success: data.success !== false,
                error: data.error || null,
                model: data.model || 'gemini-3-flash-preview'
            },
            result: {
                filled: data.filled || false,
                valueUsed: data.valueUsed || null,
                skipped: data.skipped || false
            }
        };

        this.logs.push(logEntry);
        console.log('📝 Log entry added! ID:', logEntry.id);
        console.log('📝 New logs count:', this.logs.length);
        console.log('📝 Full prompt (first 200 chars):', logEntry.prompt.full.substring(0, 200));
        return logEntry.id;
    },

    /**
     * Get all logs from current session
     * @returns {Array} Array of log entries
     */
    getAllLogs() {
        return this.logs;
    },

    /**
     * Clear all logs
     */
    clearLogs() {
        this.logs = [];
        this.init(); // Start new session
    },

    /**
     * Get statistics from logs
     * @returns {Object} Statistics object
     */
    getStatistics() {
        if (this.logs.length === 0) {
            return {
                totalPrompts: 0,
                totalTime: 0,
                avgResponseTime: 0,
                successRate: 0,
                fieldsFilled: 0,
                fieldsSkipped: 0
            };
        }

        const totalTime = this.logs.reduce((sum, log) => sum + (log.response.timeMs || 0), 0);
        const successful = this.logs.filter(log => log.response.success).length;
        const filled = this.logs.filter(log => log.result.filled).length;
        const skipped = this.logs.filter(log => log.result.skipped).length;

        return {
            totalPrompts: this.logs.length,
            totalTime: totalTime,
            avgResponseTime: Math.round(totalTime / this.logs.length),
            successRate: successful / this.logs.length,
            fieldsFilled: filled,
            fieldsSkipped: skipped
        };
    },

    /**
     * Export logs to JSON format
     * @returns {Object} Formatted JSON object
     */
    exportToJSON() {
        const endTime = new Date().toISOString();
        const statistics = this.getStatistics();

        return {
            sessionId: this.sessionId,
            startTime: this.startTime,
            endTime: endTime,
            totalPrompts: this.logs.length,
            prompts: this.logs,
            statistics: statistics
        };
    },

    /**
     * Download logs as JSON file
     */
    async downloadLogs() {
        // Ensure we have the latest logs from storage
        try {
            await this.loadFromStorage();
        } catch (error) {
            console.warn('Failed to load logs from storage before download:', error);
        }
        
        const jsonData = this.exportToJSON();
        
        // Validate that we have logs
        if (!jsonData.prompts || jsonData.prompts.length === 0) {
            console.warn('📥 No logs to download. Total prompts:', jsonData.totalPrompts);
            throw new Error('No prompt logs found. Make sure you have run autofill at least once.');
        }
        
        const jsonString = JSON.stringify(jsonData, null, 2);
        
        // Validate JSON string is not empty
        if (!jsonString || jsonString.length < 50) {
            console.error('📥 Invalid JSON data generated:', jsonString.substring(0, 100));
            throw new Error('Failed to generate valid log data');
        }
        
        // Create blob and download
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const filename = `ai-prompts-${timestamp}.json`;
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        
        // Wait a bit before removing to ensure download starts
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 200);
        
        console.log('📥 Prompt logs downloaded:', filename, '- Total prompts:', jsonData.prompts.length);
        return filename;
    },

    /**
     * Save logs to chrome.storage.local
     */
    async saveToStorage() {
        console.log('💾💾💾 saveToStorage CALLED!');
        console.log('💾 Current logs count:', this.logs?.length || 0);
        console.log('💾 chrome available?', typeof chrome !== 'undefined');
        console.log('💾 chrome.storage available?', typeof chrome !== 'undefined' && !!chrome.storage);
        console.log('💾 chrome.storage.local available?', typeof chrome !== 'undefined' && !!chrome.storage?.local);
        
        try {
            // Check if chrome.storage is available
            if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
                console.error('❌ chrome.storage.local is not available in this context');
                console.error('❌ typeof chrome:', typeof chrome);
                console.error('❌ chrome.storage:', typeof chrome !== 'undefined' ? chrome.storage : 'undefined');
                return false;
            }
            
            // Validate we have logs to save
            if (!this.logs || this.logs.length === 0) {
                console.error('❌ No logs to save (logs array is empty)');
                console.error('❌ this.logs:', this.logs);
                return false;
            }
            
            console.log('💾 Starting save process...');
            console.log('💾 Logs to save:', this.logs.length);
            console.log('💾 First log ID:', this.logs[0]?.id);
            console.log('💾 Last log ID:', this.logs[this.logs.length - 1]?.id);
            
            // Load existing logs from storage to merge
            const existing = await new Promise((resolve, reject) => {
                chrome.storage.local.get(['promptLogs'], (result) => {
                    if (chrome.runtime.lastError) {
                        reject(chrome.runtime.lastError);
                    } else {
                        resolve(result);
                    }
                });
            });
            
            let existingLogs = [];
            
            if (existing.promptLogs && existing.promptLogs.prompts) {
                existingLogs = existing.promptLogs.prompts || [];
                console.log('💾 saveToStorage: Found', existingLogs.length, 'existing logs in storage');
            }
            
            // Merge logs: combine existing with current, avoiding duplicates by ID
            const mergedLogs = [...existingLogs];
            const existingIds = new Set(existingLogs.map(log => log.id));
            let addedCount = 0;
            let updatedCount = 0;
            
            for (const log of this.logs) {
                if (!existingIds.has(log.id)) {
                    mergedLogs.push(log);
                    existingIds.add(log.id);
                    addedCount++;
                } else {
                    // Update existing log with new data
                    const index = mergedLogs.findIndex(l => l.id === log.id);
                    if (index !== -1) {
                        mergedLogs[index] = log;
                        updatedCount++;
                    }
                }
            }
            
            console.log('💾 Merge complete - added:', addedCount, 'updated:', updatedCount, 'total:', mergedLogs.length);
            
            // Update this.logs with merged data to keep in sync
            this.logs = mergedLogs;
            
            let jsonData = this.exportToJSON();
            console.log('💾 JSON data prepared:', {
                sessionId: jsonData.sessionId,
                totalPrompts: jsonData.totalPrompts,
                promptsLength: jsonData.prompts.length
            });
            
            // Limit size - only save last 500 logs
            if (jsonData.prompts.length > 500) {
                console.log('💾 Limiting to last 500 logs (was', jsonData.prompts.length, ')');
                jsonData.prompts = jsonData.prompts.slice(-500);
                this.logs = jsonData.prompts; // Update in-memory logs too
            }
            
            // Validate and prepare data for storage
            const jsonString = JSON.stringify(jsonData);
            const dataSize = jsonString.length;
            console.log('💾 Saving to chrome.storage.local.set...');
            console.log('💾 Data to save:', {
                promptsCount: jsonData.prompts.length,
                sessionId: jsonData.sessionId,
                dataSize: dataSize
            });
            
            // Chrome storage has a limit of ~10MB per item, but we'll be conservative
            // If data is too large, truncate oldest logs
            const MAX_STORAGE_SIZE = 8 * 1024 * 1024; // 8MB limit
            if (dataSize > MAX_STORAGE_SIZE) {
                console.warn('⚠️ Data size exceeds limit, truncating oldest logs...');
                const targetSize = Math.floor(MAX_STORAGE_SIZE * 0.8); // Target 80% of limit
                let truncated = false;
                
                // Remove oldest logs until we're under the limit
                while (JSON.stringify(jsonData).length > targetSize && jsonData.prompts.length > 10) {
                    jsonData.prompts.shift();
                    truncated = true;
                }
                
                if (truncated) {
                    this.logs = jsonData.prompts;
                    jsonData.totalPrompts = jsonData.prompts.length;
                    console.log('⚠️ Truncated to', jsonData.prompts.length, 'logs');
                }
            }
            
            // Verify data can be serialized
            try {
                JSON.stringify(jsonData);
            } catch (serializeError) {
                console.error('❌ Failed to serialize data:', serializeError);
                // Try to fix by removing any circular references or non-serializable data
                const cleanedData = {
                    sessionId: jsonData.sessionId,
                    startTime: jsonData.startTime,
                    endTime: jsonData.endTime,
                    totalPrompts: jsonData.totalPrompts,
                    prompts: jsonData.prompts.map(log => ({
                        id: log.id,
                        timestamp: log.timestamp,
                        field: log.field,
                        prompt: {
                            system: String(log.prompt?.system || ''),
                            user: String(log.prompt?.user || ''),
                            full: String(log.prompt?.full || ''),
                            contextSize: log.prompt?.contextSize || 0,
                            contextKeys: Array.isArray(log.prompt?.contextKeys) ? log.prompt.contextKeys : []
                        },
                        response: {
                            text: String(log.response?.text || ''),
                            timeMs: log.response?.timeMs || 0,
                            success: log.response?.success !== false,
                            error: log.response?.error ? String(log.response.error) : null,
                            model: String(log.response?.model || 'gemini-3-flash-preview')
                        },
                        result: {
                            filled: log.result?.filled || false,
                            valueUsed: log.result?.valueUsed ? String(log.result.valueUsed) : null,
                            skipped: log.result?.skipped || false
                        }
                    })),
                    statistics: jsonData.statistics
                };
                jsonData = cleanedData;
                console.log('✅ Cleaned data for serialization');
            }
            
            // Save to storage using Promise wrapper
            await new Promise((resolve, reject) => {
                chrome.storage.local.set({
                    promptLogs: jsonData,
                    promptLogsTimestamp: new Date().toISOString()
                }, () => {
                    if (chrome.runtime.lastError) {
                        console.error('❌❌❌ chrome.storage.local.set ERROR:', chrome.runtime.lastError);
                        console.error('❌ Error message:', chrome.runtime.lastError.message);
                        console.error('❌ Data size:', JSON.stringify(jsonData).length);
                        reject(chrome.runtime.lastError);
                    } else {
                        console.log('✅✅✅ SUCCESS: Prompt logs saved to storage!');
                        console.log('✅ Saved', jsonData.prompts.length, 'entries');
                        console.log('✅ Session ID:', jsonData.sessionId);
                        console.log('✅ Final data size:', JSON.stringify(jsonData).length);
                        
                        // Verify it was saved by reading back
                        chrome.storage.local.get(['promptLogs'], (verifyResult) => {
                            if (chrome.runtime.lastError) {
                                console.warn('⚠️ Could not verify save:', chrome.runtime.lastError);
                            } else if (verifyResult.promptLogs) {
                                console.log('✅ Verification: Storage contains', verifyResult.promptLogs.prompts?.length || 0, 'prompts');
                            }
                        });
                        
                        resolve();
                    }
                });
            });
            
            console.log('💾 saveToStorage returning true');
            return true;
        } catch (error) {
            console.error('💾 Error saving prompt logs:', error);
            console.error('💾 Error details:', {
                message: error.message,
                stack: error.stack,
                logsCount: this.logs?.length || 0,
                hasChromeStorage: typeof chrome !== 'undefined' && !!chrome.storage
            });
            throw error; // Re-throw to allow caller to handle
        }
    },

    /**
     * Load logs from chrome.storage.local and merge with current logs
     */
    async loadFromStorage() {
        try {
            const result = await chrome.storage.local.get(['promptLogs', 'promptLogsTimestamp']);
            console.log('📂 loadFromStorage: Storage result keys:', Object.keys(result));
            
            if (result.promptLogs) {
                const storageLogs = result.promptLogs.prompts || [];
                const storageSessionId = result.promptLogs.sessionId;
                const storageStartTime = result.promptLogs.startTime;
                
                console.log('📂 loadFromStorage: Found', storageLogs.length, 'logs in storage');
                
                // If we have no logs in memory, just use storage logs directly
                if (!this.logs || this.logs.length === 0) {
                    this.logs = [...storageLogs];
                    this.sessionId = storageSessionId || this.sessionId;
                    this.startTime = storageStartTime || this.startTime;
                    console.log('📂 loadFromStorage: Loaded logs directly (memory was empty), total:', this.logs.length);
                } else {
                    // Merge with current logs, avoiding duplicates
                    const existingIds = new Set(this.logs.map(log => log.id));
                    let addedCount = 0;
                    let updatedCount = 0;
                    
                    for (const log of storageLogs) {
                        if (!existingIds.has(log.id)) {
                            this.logs.push(log);
                            existingIds.add(log.id);
                            addedCount++;
                        } else {
                            // Update existing log if storage version is newer
                            const index = this.logs.findIndex(l => l.id === log.id);
                            if (index !== -1) {
                                const currentTimestamp = new Date(this.logs[index].timestamp || 0).getTime();
                                const storageTimestamp = new Date(log.timestamp || 0).getTime();
                                if (storageTimestamp > currentTimestamp) {
                                    this.logs[index] = log;
                                    updatedCount++;
                                }
                            }
                        }
                    }
                    
                    console.log('📂 loadFromStorage: Merged logs - added:', addedCount, 'updated:', updatedCount, 'total:', this.logs.length);
                }
                
                // Use storage session info if current session is empty
                if ((!this.sessionId || !this.startTime) && storageSessionId) {
                    this.sessionId = storageSessionId;
                    this.startTime = storageStartTime;
                }
                
                console.log('📂 Prompt logs loaded from storage, total:', this.logs.length);
            } else {
                console.log('📂 No prompt logs found in storage');
            }
        } catch (error) {
            console.error('Error loading prompt logs:', error);
            throw error; // Re-throw to allow caller to handle
        }
    },
    
    /**
     * Merge logs from another source (for combining logs from different contexts)
     */
    mergeLogs(otherLogs) {
        if (!Array.isArray(otherLogs)) {
            return;
        }
        
        const existingIds = new Set(this.logs.map(log => log.id));
        for (const log of otherLogs) {
            if (!existingIds.has(log.id)) {
                this.logs.push(log);
                existingIds.add(log.id);
            } else {
                // Update existing log if new version is newer
                const index = this.logs.findIndex(l => l.id === log.id);
                if (index !== -1 && log.timestamp > this.logs[index].timestamp) {
                    this.logs[index] = log;
                }
            }
        }
        
        console.log('📊 Logs merged, total:', this.logs.length);
    }
};

// Auto-initialize on load, but try to load from storage first if in popup context
if (typeof window !== 'undefined') {
    // Check if we're in a popup/extension context (has chrome.storage)
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        // Try to load existing logs first, then initialize if needed
        chrome.storage.local.get(['promptLogs'], (result) => {
            if (result.promptLogs && result.promptLogs.prompts && result.promptLogs.prompts.length > 0) {
                // We have existing logs, load them instead of initializing
                PromptLogger.loadFromStorage().catch(() => {
                    // If loading fails, initialize new session
                    PromptLogger.init();
                });
            } else {
                // No existing logs, initialize new session
                PromptLogger.init();
            }
        });
    } else {
        // Not in extension context, just initialize
        PromptLogger.init();
    }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PromptLogger;
}

