// Resume Parser Module
// Advanced resume parsing using AI to extract structured data

const ResumeParser = {
    /**
     * Convert PDF ArrayBuffer to images (base64) using pdf.js
     * @param {ArrayBuffer} pdfArrayBuffer - PDF file as ArrayBuffer
     * @returns {Promise<Array<string>>} Array of base64 image strings
     */
    async pdfToImages(pdfArrayBuffer) {
        // #region agent log - Function entry
        fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:10',message:'pdfToImages called',data:{arrayBufferSize:pdfArrayBuffer.byteLength,hasPdfjsLib:typeof pdfjsLib !== 'undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PDF1'})}).catch(()=>{});
        // #endregion
        try {
            // Load pdf.js dynamically via fetch (Manifest V3 compatible)
            if (typeof pdfjsLib === 'undefined') {
                // #region agent log
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:15',message:'pdfjsLib undefined - loading dynamically',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PDF1'})}).catch(()=>{});
                // #endregion
                try {
                    // Fetch pdf.js code and execute it
                    const response = await fetch('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
                    const code = await response.text();
                    // Create a function context to execute the code
                    const script = document.createElement('script');
                    script.textContent = code;
                    document.head.appendChild(script);
                    // Wait a bit for the script to execute
                    await new Promise(resolve => setTimeout(resolve, 500));
                    // #region agent log
                    fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:24',message:'pdf.js loaded dynamically',data:{hasPdfjsLib:typeof pdfjsLib !== 'undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PDF1'})}).catch(()=>{});
                    // #endregion
                } catch (loadError) {
                    // #region agent log
                    fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:27',message:'Failed to load pdf.js dynamically',data:{error:loadError.message},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PDF1'})}).catch(()=>{});
                    // #endregion
                    throw new Error(`Failed to load pdf.js: ${loadError.message}`);
                }
                if (typeof pdfjsLib === 'undefined') {
                    throw new Error('pdfjsLib is still undefined after loading pdf.js');
                }
            }

            // Set worker source (only needs to be set once)
            if (!pdfjsLib.GlobalWorkerOptions.workerSrc || pdfjsLib.GlobalWorkerOptions.workerSrc === '') {
                pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                // #region agent log
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:22',message:'Worker source set',data:{workerSrc:pdfjsLib.GlobalWorkerOptions.workerSrc},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PDF1'})}).catch(()=>{});
                // #endregion
            }

            const loadingTask = pdfjsLib.getDocument({ data: pdfArrayBuffer });
            const pdf = await loadingTask.promise;
            // #region agent log
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:28',message:'PDF loaded successfully',data:{numPages:pdf.numPages},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'IMG1'})}).catch(()=>{});
            // #endregion
            const images = [];

            // Convert each page to image (limit to first 10 pages for performance)
            const numPages = Math.min(pdf.numPages, 10);
            // #region agent log
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:33',message:'Starting image conversion',data:{totalPages:pdf.numPages,pagesToConvert:numPages},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'IMG1'})}).catch(()=>{});
            // #endregion
            for (let pageNum = 1; pageNum <= numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const viewport = page.getViewport({ scale: 2.0 });
                
                // Create canvas
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                // Render PDF page to canvas
                await page.render({
                    canvasContext: context,
                    viewport: viewport
                }).promise;

                // Convert canvas to base64 image
                const imageBase64 = canvas.toDataURL('image/png');
                // #region agent log
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:51',message:'Page converted to image',data:{pageNum:pageNum,imageBase64Length:imageBase64.length,base64Preview:imageBase64.substring(0,50)+'...'},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'IMG1'})}).catch(()=>{});
                // #endregion
                images.push(imageBase64);
            }
            // #region agent log
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:54',message:'All pages converted',data:{totalImages:images.length,avgImageSize:images.length>0?Math.round(images[0].length/1024):0},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'IMG1'})}).catch(()=>{});
            // #endregion
            return images;
        } catch (error) {
            console.error('Error converting PDF to images:', error);
            // #region agent log
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:67',message:'pdfToImages error',data:{error:error.toString(),errorMessage:error.message,errorStack:error.stack},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PDF1'})}).catch(()=>{});
            // #endregion
            return [];
        }
    },

    /**
     * Parse resume content using AI and return structured JSON
     * @param {string|ArrayBuffer} resumeContent - Resume text content or PDF ArrayBuffer
     * @param {string} apiKey - Google AI API key
     * @param {string} language - Language code ('pt' or 'en')
     * @param {boolean} isPDF - Whether resumeContent is a PDF ArrayBuffer
     * @returns {Promise<Object>} Structured resume data
     */
    async parseResumeWithAI(resumeContent, apiKey, language = 'en', isPDF = false) {
        const isPortuguese = language === 'pt';
        
        // Build prompt based on whether we'll have images or text
        // The prompt template will be customized based on actual content type
        const buildPrompt = (hasPDFOrImages, resumeText = '') => isPortuguese ? 
            `Você é um especialista em extração de dados de currículos. Sua tarefa é extrair TODAS as informações deste currículo, incluindo experiência profissional, educação, habilidades, certificações, projetos e prêmios.

IMPORTANTE: O currículo pode ter texto mal formatado ou com caracteres especiais. Procure por padrões como:
- Seções de experiência: "EXPERIENCE", "WORK EXPERIENCE", "EXPERIÊNCIA", "EXPERIÊNCIA PROFISSIONAL"
- Seções de educação: "EDUCATION", "EDUCAÇÃO", "FORMAÇÃO", "FORMAÇÃO ACADÊMICA"
- Seções de habilidades: "SKILLS", "HABILIDADES", "COMPETÊNCIAS", "TECHNICAL SKILLS"
- Seções de certificações: "CERTIFICATIONS", "CERTIFICAÇÕES", "CERTIFICADOS"
- Seções de projetos: "PROJECTS", "PROJETOS", "PORTFOLIO"

Extraia TODAS as informações relevantes deste currículo e retorne APENAS um JSON válido com a seguinte estrutura:

{
  "personalInfo": {
    "fullName": "Nome Completo",
    "firstName": "Nome",
    "lastName": "Sobrenome",
    "email": "email@exemplo.com",
    "phone": "+55 11 99999-9999",
    "address": {
      "street": "Rua, Número",
      "city": "Cidade",
      "state": "Estado",
      "zipCode": "CEP",
      "country": "País"
    },
    "linkedinUrl": "https://linkedin.com/in/perfil",
    "portfolioUrl": "https://portfolio.com (NÃO use domínios de email como hotmail.com, gmail.com - apenas URLs de portfólio/GitHub reais)",
    "summary": "Resumo profissional em 2-3 frases"
  },
  "workExperience": [
    {
      "jobTitle": "Cargo",
      "company": "Empresa",
      "location": "Localização",
      "startDate": "MM/YYYY",
      "endDate": "MM/YYYY ou Present",
      "current": true,
      "description": "Descrição detalhada",
      "achievements": ["Conquista 1", "Conquista 2"],
      "technologies": ["Tech1", "Tech2"]
    }
  ],
  "education": [
    {
      "degree": "Grau (ex: Bacharel, Mestrado)",
      "field": "Área de estudo",
      "school": "Instituição",
      "location": "Localização",
      "startDate": "YYYY",
      "endDate": "YYYY ou Present",
      "gpa": "GPA se disponível",
      "honors": ["Honrarias"]
    }
  ],
  "skills": {
    "technical": ["Skill1", "Skill2"],
    "languages": [
      {
        "language": "Idioma",
        "proficiency": "Nativo/Fluente/Intermediário/Básico"
      }
    ],
    "soft": ["Soft skill 1", "Soft skill 2"]
  },
  "certifications": [
    {
      "name": "Nome da certificação",
      "issuer": "Emissor",
      "date": "MM/YYYY",
      "expiryDate": "MM/YYYY ou null",
      "credentialId": "ID se disponível"
    }
  ],
  "projects": [
    {
      "name": "Nome do projeto",
      "description": "Descrição",
      "technologies": ["Tech1", "Tech2"],
      "url": "URL se disponível",
      "date": "MM/YYYY"
    }
  ],
  "awards": [
    {
      "title": "Título do prêmio",
      "issuer": "Emissor",
      "date": "YYYY",
      "description": "Descrição"
    }
  ]
}

CRÍTICO:
- Extraia TODAS as informações explícitas no currículo - não deixe campos vazios se a informação existir
- EXTRAIA EXPERIÊNCIA PROFISSIONAL: Todas as empresas, cargos, datas, descrições, tecnologias usadas
- EXTRAIA EDUCAÇÃO: Todas as instituições, graus, áreas de estudo, datas
- EXTRAIA SKILLS: Todas as tecnologias, linguagens, frameworks, ferramentas mencionadas
- EXTRAIA CERTIFICAÇÕES: Todas as certificações, emissores, datas
- EXTRAIA PROJETOS: Todos os projetos mencionados com descrições e tecnologias
- Use datas exatas como aparecem no currículo
- Não invente ou estime informações
- Se uma seção realmente não existir, retorne array vazio []
- Retorne APENAS o JSON, sem markdown, sem explicações
- IMPORTANTE: O currículo pode ter texto mal formatado - procure por padrões como "EXPERIENCE", "WORK EXPERIENCE", "EDUCATION", "SKILLS", "CERTIFICATIONS" mesmo que estejam em formatos diferentes

CURRÍCULO:${hasPDFOrImages ? '\n[PDF enviado diretamente - analise o documento PDF anexado abaixo]' : resumeText ? `\n${resumeText.substring(0, 15000)}` : '\n[Conteúdo do currículo não disponível]'}

EXEMPLO DE RESPOSTA ESPERADA:
Se o currículo menciona "Senior Software Engineer at BuyCo from Jan 2023 to Present", você DEVE incluir:
{
  "workExperience": [{
    "jobTitle": "Senior Software Engineer",
    "company": "BuyCo",
    "startDate": "01/2023",
    "endDate": "Present",
    "current": true,
    "description": "...",
    "technologies": ["..."]
  }]
}

Se o currículo menciona "MSc in Computer Science at UFMG from 2021 to 2025", você DEVE incluir:
{
  "education": [{
    "degree": "Mestrado",
    "field": "Ciência da Computação",
    "school": "UFMG",
    "startDate": "2021",
    "endDate": "2025"
  }]
}

Se o currículo menciona tecnologias como "React, TypeScript, Python, AWS", você DEVE incluir:
{
  "skills": {
    "technical": ["React", "TypeScript", "Python", "AWS", ...]
  }
}

NÃO deixe arrays vazios se a informação existir no currículo!` :
            `You are an expert in resume data extraction. Your task is to extract ALL information from this resume, including work experience, education, skills, certifications, projects, and awards.

IMPORTANT: The resume may have poorly formatted text or special characters. Look for patterns like:
- Experience sections: "EXPERIENCE", "WORK EXPERIENCE", "EMPLOYMENT"
- Education sections: "EDUCATION", "ACADEMIC BACKGROUND"
- Skills sections: "SKILLS", "TECHNICAL SKILLS", "COMPETENCIES"
- Certifications sections: "CERTIFICATIONS", "CERTIFICATES"
- Projects sections: "PROJECTS", "PORTFOLIO"

Extract ALL relevant information from this resume and return ONLY a valid JSON with the following structure:

{
  "personalInfo": {
    "fullName": "Full Name",
    "firstName": "First Name",
    "lastName": "Last Name",
    "email": "email@example.com",
    "phone": "+1 555-123-4567",
    "address": {
      "street": "Street, Number",
      "city": "City",
      "state": "State",
      "zipCode": "Zip Code",
      "country": "Country"
    },
    "linkedinUrl": "https://linkedin.com/in/profile",
    "portfolioUrl": "https://portfolio.com (do NOT use email domains like hotmail.com, gmail.com - only real portfolio/GitHub URLs)",
    "summary": "Professional summary in 2-3 sentences"
  },
  "workExperience": [
    {
      "jobTitle": "Job Title",
      "company": "Company",
      "location": "Location",
      "startDate": "MM/YYYY",
      "endDate": "MM/YYYY or Present",
      "current": true,
      "description": "Detailed description",
      "achievements": ["Achievement 1", "Achievement 2"],
      "technologies": ["Tech1", "Tech2"]
    }
  ],
  "education": [
    {
      "degree": "Degree (e.g., Bachelor, Master)",
      "field": "Field of study",
      "school": "Institution",
      "location": "Location",
      "startDate": "YYYY",
      "endDate": "YYYY or Present",
      "gpa": "GPA if available",
      "honors": ["Honors"]
    }
  ],
  "skills": {
    "technical": ["Skill1", "Skill2"],
    "languages": [
      {
        "language": "Language",
        "proficiency": "Native/Fluent/Intermediate/Basic"
      }
    ],
    "soft": ["Soft skill 1", "Soft skill 2"]
  },
  "certifications": [
    {
      "name": "Certification name",
      "issuer": "Issuer",
      "date": "MM/YYYY",
      "expiryDate": "MM/YYYY or null",
      "credentialId": "ID if available"
    }
  ],
  "projects": [
    {
      "name": "Project name",
      "description": "Description",
      "technologies": ["Tech1", "Tech2"],
      "url": "URL if available",
      "date": "MM/YYYY"
    }
  ],
  "awards": [
    {
      "title": "Award title",
      "issuer": "Issuer",
      "date": "YYYY",
      "description": "Description"
    }
  ]
}

CRITICAL:
- Extract ALL information explicitly stated in the resume - do not leave fields empty if information exists
- EXTRACT WORK EXPERIENCE: All companies, job titles, dates, descriptions, technologies used
- EXTRACT EDUCATION: All institutions, degrees, fields of study, dates
- EXTRACT SKILLS: All technologies, languages, frameworks, tools mentioned
- EXTRACT CERTIFICATIONS: All certifications, issuers, dates
- EXTRACT PROJECTS: All projects mentioned with descriptions and technologies
- Use exact dates as they appear in the resume
- Do not invent or estimate information
- If a section truly doesn't exist, return empty array []
- Return ONLY the JSON, no markdown, no explanations
- IMPORTANT: The resume may have poorly formatted text - look for patterns like "EXPERIENCE", "WORK EXPERIENCE", "EDUCATION", "SKILLS", "CERTIFICATIONS" even if they appear in different formats

RESUME:${hasPDFOrImages ? '\n[PDF sent directly - analyze the attached PDF document below]' : resumeText ? `\n${resumeText.substring(0, 15000)}` : '\n[Resume content not available]'}

EXAMPLE OF EXPECTED RESPONSE:
If the resume mentions "Senior Software Engineer at BuyCo from Jan 2023 to Present", you MUST include:
{
  "workExperience": [{
    "jobTitle": "Senior Software Engineer",
    "company": "BuyCo",
    "startDate": "01/2023",
    "endDate": "Present",
    "current": true,
    "description": "...",
    "technologies": ["..."]
  }]
}

If the resume mentions "MSc in Computer Science at UFMG from 2021 to 2025", you MUST include:
{
  "education": [{
    "degree": "Master",
    "field": "Computer Science",
    "school": "UFMG",
    "startDate": "2021",
    "endDate": "2025"
  }]
}

If the resume mentions technologies like "React, TypeScript, Python, AWS", you MUST include:
{
  "skills": {
    "technical": ["React", "TypeScript", "Python", "AWS", ...]
  }
}

DO NOT leave arrays empty if the information exists in the resume!`;

        try {
            // Use Gemini 3 Flash (latest and most intelligent model)
            // Model: gemini-3-flash-preview (as per https://ai.google.dev/gemini-api/docs/models)
            const modelName = 'gemini-3-flash-preview';
            
            // Build request payload - support both text and images
            const parts = [];
            let prompt;
            
            // If we have PDF ArrayBuffer, try to send it directly as PDF to Gemini
            if (isPDF && resumeContent instanceof ArrayBuffer) {
                // #region agent log - Log PDF ArrayBuffer details
                const pdfHash = await crypto.subtle.digest('SHA-256', resumeContent.slice(0, 1024)).then(hash => Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16));
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:405',message:'About to send PDF directly to Gemini',data:{arrayBufferSize:resumeContent.byteLength,pdfHash:pdfHash},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PDFDIRECT'})}).catch(()=>{});
                // #endregion
                
                // Convert ArrayBuffer to base64 - process in chunks to avoid stack overflow
                const uint8Array = new Uint8Array(resumeContent);
                // Process in chunks of 8192 bytes to avoid "Maximum call stack size exceeded"
                let binaryString = '';
                const chunkSize = 8192;
                for (let i = 0; i < uint8Array.length; i += chunkSize) {
                    const chunk = uint8Array.subarray(i, i + chunkSize);
                    binaryString += String.fromCharCode.apply(null, chunk);
                }
                const base64String = btoa(binaryString);
                
                // Build prompt for PDF mode
                prompt = buildPrompt(true, '');
                
                // Add PDF directly as inlineData with mimeType application/pdf
                parts.push({
                    inlineData: {
                        mimeType: 'application/pdf',
                        data: base64String
                    }
                });
                
                // Add prompt text after PDF
                parts.push({ text: prompt });
                
                // #region agent log
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:425',message:'Parts array ready with PDF',data:{totalParts:parts.length,hasPDF:true,hasPrompt:true,promptLength:prompt.length,pdfSize:resumeContent.byteLength,base64Length:base64String.length,promptPreview:prompt.substring(0,200)},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PDFDIRECT'})}).catch(()=>{});
                // #endregion
            } else {
                // Regular text prompt - build prompt with text content
                const textContent = typeof resumeContent === 'string' ? resumeContent : '';
                prompt = buildPrompt(false, textContent);
                // #region agent log - Log what text is being sent
                const textSections = {
                    hasExperience: /(experience|experiência|work|trabalho)/i.test(textContent),
                    hasEducation: /(education|educação|formação|academic)/i.test(textContent),
                    hasSkills: /(skill|habilidade|competência|technical)/i.test(textContent),
                    experienceMatches: textContent.match(/(?:experience|experiência|work experience)[\s\S]{0,2000}/i)?.slice(0, 500) || 'not found',
                    educationMatches: textContent.match(/(?:education|educação|formação)[\s\S]{0,2000}/i)?.slice(0, 500) || 'not found',
                    skillsMatches: textContent.match(/(?:skill|habilidade|technical skill)[\s\S]{0,2000}/i)?.slice(0, 500) || 'not found'
                };
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:326',message:'Using text-only mode',data:{isPDF:isPDF,isArrayBuffer:resumeContent instanceof ArrayBuffer,textLength:textContent.length,textPreview:textContent.substring(0,500),promptLength:prompt.length,textSections:textSections},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'IMG2'})}).catch(()=>{});
                // #endregion
                parts.push({ text: prompt });
            }
            
            const requestPayload = {
                contents: [{
                    role: "user",
                    parts: parts
                }]
            };
            // #region agent log - Log payload structure (without full base64) and full prompt
            const payloadForLog = JSON.parse(JSON.stringify(requestPayload));
            let promptText = '';
            if (payloadForLog.contents[0].parts) {
                payloadForLog.contents[0].parts = payloadForLog.contents[0].parts.map(p => {
                    if (p.inlineData && p.inlineData.data) {
                        return { inlineData: { mimeType: p.inlineData.mimeType, data: `[BASE64_DATA:${p.inlineData.data.length} chars]` } };
                    }
                    if (p.text) {
                        promptText = p.text;
                        return { text: p.text.substring(0, 1000) + (p.text.length > 1000 ? '...[TRUNCATED]' : '') };
                    }
                    return p;
                });
            }
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:330',message:'API request payload prepared',data:{model:modelName,partsCount:parts.length,payloadStructure:payloadForLog,fullPrompt:promptText,promptLength:promptText.length,promptMentionsImages:promptText.includes('imagens')||promptText.includes('images')},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PROMPT1'})}).catch(()=>{});
            // #endregion
            
            let response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestPayload)
                }
            );

            // Try fallback to 2.5-flash if 3.0 is not available
            if (!response.ok && response.status === 404) {
                console.warn('Gemini 3 Flash not available, trying 2.5-flash as fallback');
                response = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            contents: [{
                                role: "user",
                                parts: parts
                            }]
                        })
                    }
                );
            }

            // #region agent log - Log response status
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:323',message:'API response received',data:{status:response.status,ok:response.ok,statusText:response.statusText},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'API2'})}).catch(()=>{});
            // #endregion
            
            if (!response.ok) {
                const errorText = await response.text();
                // #region agent log
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:326',message:'API error response',data:{status:response.status,errorText:errorText,isPDF:isPDF},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'API2'})}).catch(()=>{});
                // #endregion
                
                // If PDF was sent and got error, throw special error to trigger fallback
                if (isPDF && (response.status === 400 || response.status === 415)) {
                    throw new Error('PDF_NOT_SUPPORTED - falling back to text extraction');
                }
                
                throw new Error(`AI API Error: ${response.status} - ${errorText}`);
            }

            const result = await response.json();
            // #region agent log - Log full API result structure
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:333',message:'API result structure',data:{hasCandidates:!!result.candidates,candidatesCount:result.candidates?.length||0,hasContent:!!result.candidates?.[0]?.content,hasParts:!!result.candidates?.[0]?.content?.parts,partsCount:result.candidates?.[0]?.content?.parts?.length||0,fullResult:JSON.stringify(result)},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'API2'})}).catch(()=>{});
            // #endregion
            const jsonText = result.candidates?.[0]?.content?.parts?.[0]?.text.trim() || '';

            // #region agent log - Log raw AI response
            console.log('🤖 AI Raw Response (first 1000 chars):', jsonText.substring(0, 1000));
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:329',message:'AI raw response received',data:{responseLength:jsonText.length,responsePreview:jsonText.substring(0, 500),fullResponse:jsonText},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'A'})}).catch(()=>{});
            // #endregion

            if (!jsonText) {
                throw new Error('Empty response from AI');
            }

            // Clean markdown if present
            let cleaned = jsonText
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '')
                .replace(/^[^{]*/, '') // Remove text before first {
                .replace(/[^}]*$/, '') // Remove text after last }
                .trim();
            // #region agent log - Log after initial cleaning
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:345',message:'JSON after initial cleaning',data:{cleanedLength:cleaned.length,cleanedPreview:cleaned.substring(0,500)},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PARSE1'})}).catch(()=>{});
            // #endregion

            // Try to find JSON object if wrapped in other text
            const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                cleaned = jsonMatch[0];
                // #region agent log
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:351',message:'JSON extracted from match',data:{cleanedLength:cleaned.length,matchFound:true},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PARSE1'})}).catch(()=>{});
                // #endregion
            } else {
                // #region agent log
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:351',message:'No JSON match found',data:{cleanedLength:cleaned.length,cleanedContent:cleaned},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'PARSE1'})}).catch(()=>{});
                // #endregion
            }

            // #region agent log - Log cleaned JSON
            console.log('🔧 Cleaned JSON (first 500 chars):', cleaned.substring(0, 500));
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:241',message:'Cleaned JSON before parsing',data:{cleanedLength:cleaned.length,cleanedPreview:cleaned.substring(0, 200)},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'B'})}).catch(()=>{});
            // #endregion

            let parsedData;
            try {
                parsedData = JSON.parse(cleaned);
                // #region agent log - Log parsed data BEFORE validation
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:361',message:'JSON parsed successfully BEFORE validation',data:{hasPersonalInfo:!!parsedData.personalInfo,personalInfoKeys:parsedData.personalInfo?Object.keys(parsedData.personalInfo):[],workExpCount:parsedData.workExperience?.length||0,educationCount:parsedData.education?.length||0,fullParsedData:JSON.stringify(parsedData)},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'C'})}).catch(()=>{});
                // #endregion
            } catch (parseError) {
                console.error('❌ JSON Parse Error:', parseError);
                console.error('❌ Failed JSON (first 1000 chars):', cleaned.substring(0, 1000));
                // #region agent log
                fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:363',message:'JSON parse error',data:{error:parseError.message,failedJson:cleaned.substring(0, 1000),cleanedLength:cleaned.length},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'B'})}).catch(()=>{});
                // #endregion
                throw new Error(`Failed to parse JSON from AI response: ${parseError.message}`);
            }
            
            // #region agent log - Log parsed data structure BEFORE validation
            console.log('✅ Parsed Data Structure (BEFORE validation):', {
                hasPersonalInfo: !!parsedData.personalInfo,
                personalInfoKeys: parsedData.personalInfo ? Object.keys(parsedData.personalInfo) : [],
                workExpCount: parsedData.workExperience?.length || 0,
                educationCount: parsedData.education?.length || 0,
                fullData: parsedData
            });
            // #endregion
            
            // Validate and ensure structure
            const validated = this.validateResumeStructure(parsedData);
            // #region agent log - Log validated data structure
            fetch('http://127.0.0.1:7245/ingest/72cb7de1-6c01-4e2b-9456-ac785ed71789',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'resume-parser.js:381',message:'Validated data structure AFTER validation',data:{hasPersonalInfo:!!validated.personalInfo,personalInfoKeys:validated.personalInfo?Object.keys(validated.personalInfo):[],workExpCount:validated.workExperience?.length||0,educationCount:validated.education?.length||0,fullValidatedData:JSON.stringify(validated)},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'D'})}).catch(()=>{});
            // #endregion
            return validated;
        } catch (error) {
            console.error('ResumeParser: Error parsing resume with AI:', error);
            throw error;
        }
    },

    /**
     * Validate and ensure resume data structure
     * @param {Object} data - Parsed resume data
     * @returns {Object} Validated resume data
     */
    validateResumeStructure(data) {
        const structure = {
            personalInfo: data.personalInfo || {},
            workExperience: Array.isArray(data.workExperience) ? data.workExperience : [],
            education: Array.isArray(data.education) ? data.education : [],
            skills: data.skills || { technical: [], languages: [], soft: [] },
            certifications: Array.isArray(data.certifications) ? data.certifications : [],
            projects: Array.isArray(data.projects) ? data.projects : [],
            awards: Array.isArray(data.awards) ? data.awards : []
        };

        // Ensure skills structure
        if (!structure.skills.technical) structure.skills.technical = [];
        if (!structure.skills.languages) structure.skills.languages = [];
        if (!structure.skills.soft) structure.skills.soft = [];

        // Ensure personalInfo has basic structure
        if (!structure.personalInfo.address) {
            structure.personalInfo.address = {
                street: '',
                city: '',
                state: '',
                zipCode: '',
                country: ''
            };
        }

        return structure;
    },

    /**
     * Merge multiple resume data objects into one, combining arrays and using the most complete info
     * @param {Array<Object>} resumeDataArray - Array of parsed resume data objects
     * @returns {Object} Merged resume data
     */
    mergeResumeData(resumeDataArray) {
        if (!Array.isArray(resumeDataArray) || resumeDataArray.length === 0) {
            return this.validateResumeStructure({});
        }

        if (resumeDataArray.length === 1) {
            return this.validateResumeStructure(resumeDataArray[0]);
        }

        const merged = {
            personalInfo: {},
            workExperience: [],
            education: [],
            skills: { technical: [], languages: [], soft: [] },
            certifications: [],
            projects: [],
            awards: []
        };

        // Track seen items to avoid duplicates
        const seenExperiences = new Set();
        const seenEducation = new Set();
        const seenCertifications = new Set();
        const seenProjects = new Set();
        const seenAwards = new Set();
        const seenTechnicalSkills = new Set();
        const seenSoftSkills = new Set();
        const seenLanguages = new Set();

        // Process each resume data
        resumeDataArray.forEach(data => {
            const validated = this.validateResumeStructure(data);

            // Merge personalInfo (prefer non-empty values)
            if (validated.personalInfo) {
                Object.keys(validated.personalInfo).forEach(key => {
                    if (key === 'address') {
                        if (!merged.personalInfo.address) {
                            merged.personalInfo.address = {};
                        }
                        Object.keys(validated.personalInfo.address || {}).forEach(addrKey => {
                            if (!merged.personalInfo.address[addrKey] && validated.personalInfo.address[addrKey]) {
                                merged.personalInfo.address[addrKey] = validated.personalInfo.address[addrKey];
                            }
                        });
                    } else {
                        if (!merged.personalInfo[key] && validated.personalInfo[key]) {
                            merged.personalInfo[key] = validated.personalInfo[key];
                        }
                    }
                });
            }

            // Merge work experience (avoid duplicates based on company + title)
            if (Array.isArray(validated.workExperience)) {
                validated.workExperience.forEach(exp => {
                    const key = `${exp.company || ''}_${exp.jobTitle || ''}_${exp.startDate || ''}`;
                    if (!seenExperiences.has(key)) {
                        seenExperiences.add(key);
                        merged.workExperience.push(exp);
                    }
                });
            }

            // Merge education (avoid duplicates based on school + degree)
            if (Array.isArray(validated.education)) {
                validated.education.forEach(edu => {
                    const key = `${edu.school || ''}_${edu.degree || ''}_${edu.startDate || ''}`;
                    if (!seenEducation.has(key)) {
                        seenEducation.add(key);
                        merged.education.push(edu);
                    }
                });
            }

            // Merge certifications
            if (Array.isArray(validated.certifications)) {
                validated.certifications.forEach(cert => {
                    const key = `${cert.name || ''}_${cert.issuer || ''}`;
                    if (!seenCertifications.has(key)) {
                        seenCertifications.add(key);
                        merged.certifications.push(cert);
                    }
                });
            }

            // Merge projects
            if (Array.isArray(validated.projects)) {
                validated.projects.forEach(proj => {
                    const key = `${proj.name || ''}_${proj.date || ''}`;
                    if (!seenProjects.has(key)) {
                        seenProjects.add(key);
                        merged.projects.push(proj);
                    }
                });
            }

            // Merge awards
            if (Array.isArray(validated.awards)) {
                validated.awards.forEach(award => {
                    const key = `${award.title || ''}_${award.issuer || ''}_${award.date || ''}`;
                    if (!seenAwards.has(key)) {
                        seenAwards.add(key);
                        merged.awards.push(award);
                    }
                });
            }

            // Merge skills
            if (validated.skills) {
                if (Array.isArray(validated.skills.technical)) {
                    validated.skills.technical.forEach(skill => {
                        const key = skill.toLowerCase().trim();
                        if (!seenTechnicalSkills.has(key)) {
                            seenTechnicalSkills.add(key);
                            merged.skills.technical.push(skill);
                        }
                    });
                }
                if (Array.isArray(validated.skills.soft)) {
                    validated.skills.soft.forEach(skill => {
                        const key = skill.toLowerCase().trim();
                        if (!seenSoftSkills.has(key)) {
                            seenSoftSkills.add(key);
                            merged.skills.soft.push(skill);
                        }
                    });
                }
                if (Array.isArray(validated.skills.languages)) {
                    validated.skills.languages.forEach(lang => {
                        const key = `${lang.language || ''}_${lang.proficiency || ''}`;
                        if (!seenLanguages.has(key)) {
                            seenLanguages.add(key);
                            merged.skills.languages.push(lang);
                        }
                    });
                }
            }
        });

        return this.validateResumeStructure(merged);
    },

    /**
     * Map parsed resume data to form fields
     * @param {Object} parsedData - Structured resume data
     * @returns {Object} Mapped form data
     */
    mapToFormFields(parsedData) {
        const mapped = {};
        const personalInfo = parsedData.personalInfo || {};

        // Helper function to ensure value is a string
        const ensureString = (value) => {
            if (value === null || value === undefined) return null;
            if (typeof value === 'string') return value.trim();
            if (typeof value === 'number') return String(value);
            if (typeof value === 'object') {
                console.warn('ResumeParser: Attempted to map object value, converting to JSON:', value);
                return JSON.stringify(value);
            }
            return String(value);
        };

        // Basic fields - ensure all are strings
        if (personalInfo.firstName) mapped.firstName = ensureString(personalInfo.firstName);
        if (personalInfo.lastName) mapped.lastName = ensureString(personalInfo.lastName);
        if (personalInfo.email) mapped.email = ensureString(personalInfo.email);
        if (personalInfo.phone) mapped.phone = ensureString(personalInfo.phone);
        if (personalInfo.linkedinUrl) mapped.linkedinUrl = ensureString(personalInfo.linkedinUrl);
        
        // Validate portfolio URL - exclude common email domains
        if (personalInfo.portfolioUrl) {
            const portfolioUrl = ensureString(personalInfo.portfolioUrl);
            const emailDomains = ['hotmail.com', 'gmail.com', 'yahoo.com', 'outlook.com', 'icloud.com', 'aol.com'];
            const urlLower = portfolioUrl.toLowerCase();
            const isEmailDomain = emailDomains.some(domain => urlLower.includes(domain));
            if (!isEmailDomain) {
                mapped.portfolioUrl = portfolioUrl;
            } else {
                console.warn('ResumeParser: Filtered out email domain as portfolio URL:', portfolioUrl);
            }
        }

        // Address fields - ensure all are strings
        if (personalInfo.address) {
            const addr = personalInfo.address;
            // If address is already a string, use it directly
            if (typeof addr === 'string') {
                mapped.address = ensureString(addr);
            } else if (typeof addr === 'object') {
                // Extract individual address components
                if (addr.street) mapped.address = ensureString(addr.street);
                if (addr.city) mapped.city = ensureString(addr.city);
                if (addr.state) mapped.state = ensureString(addr.state);
                if (addr.zipCode) mapped.zipCode = ensureString(addr.zipCode);
                if (addr.country) mapped.country = ensureString(addr.country);
            }
        }

        // Additional Info - combine skills, summary, and key experience
        const additionalInfoParts = [];
        
        // Add professional summary if available
        if (personalInfo.summary) {
            additionalInfoParts.push(ensureString(personalInfo.summary));
        }
        
        // Add skills
        if (parsedData.skills) {
            const allSkills = [
                ...(parsedData.skills.technical || []),
                ...(parsedData.skills.soft || [])
            ];
            if (allSkills.length > 0) {
                additionalInfoParts.push(allSkills.map(s => ensureString(s)).filter(s => s).join(', '));
            }
        }
        
        // Add languages if available
        if (parsedData.skills && parsedData.skills.languages && parsedData.skills.languages.length > 0) {
            const languages = parsedData.skills.languages.map(lang => {
                if (typeof lang === 'string') return lang;
                if (lang.language && lang.proficiency) {
                    return `${ensureString(lang.language)} (${ensureString(lang.proficiency)})`;
                }
                return ensureString(lang.language || lang);
            }).filter(l => l);
            if (languages.length > 0) {
                additionalInfoParts.push(`Languages: ${languages.join(', ')}`);
            }
        }
        
        // Add years of experience from work experience
        if (parsedData.workExperience && parsedData.workExperience.length > 0) {
            const yearsExp = parsedData.workExperience.length;
            if (yearsExp > 0) {
                additionalInfoParts.push(`${yearsExp}+ years of professional experience`);
            }
        }
        
        if (additionalInfoParts.length > 0) {
            mapped.additionalInfo = additionalInfoParts.join('. ');
        }

        return mapped;
    }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ResumeParser;
}

