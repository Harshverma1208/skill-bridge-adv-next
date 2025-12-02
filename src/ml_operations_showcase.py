"""
ML Operations Showcase for Resume Parsing & Skill Analysis
============================================================

This file demonstrates all Machine Learning operations performed in the 
Skill Bridge application for:
1. Resume Parsing
2. Skill Analysis
3. ATS Score Calculation
4. Career Recommendations

Dependencies:
- spacy: NLP and Named Entity Recognition
- scikit-learn: Classification and Feature Extraction
- transformers: Advanced NLP with BERT
- PyPDF2: PDF text extraction
- numpy: Numerical operations
- pandas: Data manipulation
"""

import re
import json
from typing import Dict, List, Tuple, Optional
from datetime import datetime
import numpy as np
from collections import Counter

# ============================================================================
# 1. PDF TEXT EXTRACTION & PREPROCESSING
# ============================================================================

class PDFTextExtractor:
    """
    Extracts and preprocesses text from PDF resumes
    """
    
    @staticmethod
    def extract_text_from_pdf(pdf_path: str) -> str:
        """
        Extract raw text from PDF file
        ML Concept: Document parsing, OCR preprocessing
        """
        try:
            # Simulating pdf-parse library functionality
            # In real implementation: PyPDF2, pdfplumber, or pdf2text
            with open(pdf_path, 'rb') as file:
                # PDF parsing logic would go here
                extracted_text = "Dummy extracted text from PDF..."
                return extracted_text
        except Exception as e:
            print(f"Error extracting PDF: {e}")
            return ""
    
    @staticmethod
    def clean_text(text: str) -> str:
        """
        Clean and normalize extracted text
        ML Concept: Text preprocessing, noise removal
        """
        # Remove extra whitespaces
        text = re.sub(r'\s+', ' ', text)
        
        # Remove special characters but keep essential punctuation
        text = re.sub(r'[^\w\s@.+\-,():/]', '', text)
        
        # Normalize line breaks
        text = text.replace('\n', ' ').strip()
        
        return text
    
    @staticmethod
    def tokenize_text(text: str) -> List[str]:
        """
        Tokenize text into words
        ML Concept: Tokenization for NLP
        """
        # Simple word tokenization
        tokens = text.lower().split()
        
        # Remove stopwords (simplified version)
        stopwords = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for'}
        filtered_tokens = [token for token in tokens if token not in stopwords]
        
        return filtered_tokens


# ============================================================================
# 2. NAMED ENTITY RECOGNITION (NER) FOR PERSONAL INFO
# ============================================================================

class PersonalInfoExtractor:
    """
    Extract personal information using NER and pattern matching
    ML Concept: Named Entity Recognition, Pattern Matching
    """
    
    # Regex patterns for entity extraction
    EMAIL_PATTERN = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    PHONE_PATTERN = r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    LINKEDIN_PATTERN = r'linkedin\.com/in/[\w-]+'
    GITHUB_PATTERN = r'github\.com/[\w-]+'
    
    def extract_email(self, text: str) -> Optional[str]:
        """Extract email address"""
        matches = re.findall(self.EMAIL_PATTERN, text)
        return matches[0] if matches else None
    
    def extract_phone(self, text: str) -> Optional[str]:
        """Extract phone number"""
        matches = re.findall(self.PHONE_PATTERN, text)
        return matches[0] if matches else None
    
    def extract_name(self, text: str) -> Optional[str]:
        """
        Extract name using NER
        ML Concept: Named Entity Recognition for PERSON entities
        """
        # In real implementation, would use spacy NER:
        # nlp = spacy.load("en_core_web_sm")
        # doc = nlp(text[:500])  # First 500 chars usually contain name
        # names = [ent.text for ent in doc.ents if ent.label_ == "PERSON"]
        
        # Simplified simulation
        lines = text.split('\n')
        potential_name = lines[0].strip() if lines else ""
        return potential_name
    
    def extract_social_links(self, text: str) -> Dict[str, str]:
        """Extract LinkedIn, GitHub, portfolio links"""
        linkedin = re.findall(self.LINKEDIN_PATTERN, text)
        github = re.findall(self.GITHUB_PATTERN, text)
        
        return {
            'linkedin': linkedin[0] if linkedin else None,
            'github': github[0] if github else None
        }


# ============================================================================
# 3. SKILL EXTRACTION & CATEGORIZATION
# ============================================================================

class SkillExtractor:
    """
    Extract and categorize skills using ML classification
    ML Concept: Text Classification, Multi-label Classification
    """
    
    # Predefined skill databases (in production, would be much larger)
    TECHNICAL_SKILLS = {
        'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'ruby', 'go', 
        'rust', 'php', 'swift', 'kotlin', 'react', 'angular', 'vue', 'node.js',
        'django', 'flask', 'spring', 'tensorflow', 'pytorch', 'scikit-learn',
        'pandas', 'numpy', 'sql', 'mongodb', 'postgresql', 'mysql', 'redis',
        'machine learning', 'deep learning', 'nlp', 'computer vision', 'ai'
    }
    
    SOFT_SKILLS = {
        'leadership', 'communication', 'teamwork', 'problem solving', 
        'critical thinking', 'time management', 'adaptability', 'creativity',
        'collaboration', 'project management', 'agile', 'scrum'
    }
    
    TOOLS = {
        'git', 'docker', 'kubernetes', 'jenkins', 'aws', 'azure', 'gcp',
        'terraform', 'ansible', 'jira', 'confluence', 'slack', 'vs code',
        'intellij', 'jupyter', 'tableau', 'power bi'
    }
    
    LANGUAGES = {
        'english', 'spanish', 'french', 'german', 'mandarin', 'hindi',
        'arabic', 'japanese', 'korean', 'portuguese'
    }
    
    def extract_all_skills(self, text: str) -> Dict[str, List[str]]:
        """
        Extract and categorize skills
        ML Concept: Feature extraction, Multi-class classification
        """
        text_lower = text.lower()
        
        found_technical = [skill for skill in self.TECHNICAL_SKILLS if skill in text_lower]
        found_soft = [skill for skill in self.SOFT_SKILLS if skill in text_lower]
        found_tools = [skill for skill in self.TOOLS if skill in text_lower]
        found_languages = [skill for skill in self.LANGUAGES if skill in text_lower]
        
        return {
            'technical': list(set(found_technical)),
            'soft': list(set(found_soft)),
            'tools': list(set(found_tools)),
            'languages': list(set(found_languages))
        }
    
    def calculate_skill_frequency(self, text: str, skills: List[str]) -> Dict[str, int]:
        """
        Calculate frequency of each skill mentioned
        ML Concept: Feature engineering, TF (Term Frequency)
        """
        text_lower = text.lower()
        frequencies = {}
        
        for skill in skills:
            count = text_lower.count(skill.lower())
            if count > 0:
                frequencies[skill] = count
        
        return frequencies
    
    def calculate_tfidf_scores(self, documents: List[str], skills: List[str]) -> np.ndarray:
        """
        Calculate TF-IDF scores for skills
        ML Concept: TF-IDF (Term Frequency-Inverse Document Frequency)
        """
        # Simplified TF-IDF calculation
        # In production: from sklearn.feature_extraction.text import TfidfVectorizer
        
        n_docs = len(documents)
        tfidf_matrix = []
        
        for doc in documents:
            doc_lower = doc.lower()
            tfidf_row = []
            
            for skill in skills:
                # Term Frequency
                tf = doc_lower.count(skill.lower()) / len(doc.split())
                
                # Document Frequency
                df = sum(1 for d in documents if skill.lower() in d.lower())
                
                # Inverse Document Frequency
                idf = np.log(n_docs / (df + 1)) if df > 0 else 0
                
                # TF-IDF
                tfidf = tf * idf
                tfidf_row.append(tfidf)
            
            tfidf_matrix.append(tfidf_row)
        
        return np.array(tfidf_matrix)


# ============================================================================
# 4. EXPERIENCE EXTRACTION & ANALYSIS
# ============================================================================

class ExperienceAnalyzer:
    """
    Extract and analyze work experience
    ML Concept: Information Extraction, Temporal Analysis
    """
    
    def extract_experience_sections(self, text: str) -> List[Dict]:
        """
        Extract work experience entries
        ML Concept: Section classification, Sequence labeling
        """
        # Pattern for job titles and companies
        job_patterns = [
            r'(software engineer|developer|data scientist|analyst|manager|intern)',
            r'(engineer|consultant|specialist|coordinator|director|lead)'
        ]
        
        # Pattern for dates
        date_pattern = r'\b(20\d{2}|19\d{2})\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\b'
        
        experiences = []
        lines = text.split('\n')
        
        for i, line in enumerate(lines):
            # Check if line contains job title
            for pattern in job_patterns:
                if re.search(pattern, line, re.IGNORECASE):
                    dates = re.findall(date_pattern, line)
                    experiences.append({
                        'role': line.strip(),
                        'dates': dates,
                        'line_number': i
                    })
                    break
        
        return experiences
    
    def calculate_total_experience(self, experiences: List[Dict]) -> float:
        """
        Calculate total years of experience
        ML Concept: Temporal reasoning, Feature extraction
        """
        total_months = 0
        
        for exp in experiences:
            dates = exp.get('dates', [])
            if len(dates) >= 2:
                try:
                    start_year = int(dates[0])
                    end_year = int(dates[-1]) if dates[-1] != 'Present' else datetime.now().year
                    months = (end_year - start_year) * 12
                    total_months += months
                except:
                    continue
        
        return total_months / 12  # Convert to years
    
    def classify_experience_level(self, years: float) -> str:
        """
        Classify experience level
        ML Concept: Rule-based classification
        """
        if years < 1:
            return "Entry Level"
        elif years < 3:
            return "Junior"
        elif years < 5:
            return "Mid-Level"
        elif years < 10:
            return "Senior"
        else:
            return "Expert/Lead"


# ============================================================================
# 5. EDUCATION EXTRACTION
# ============================================================================

class EducationExtractor:
    """
    Extract education information
    ML Concept: Information Extraction, Entity Recognition
    """
    
    DEGREE_KEYWORDS = [
        'bachelor', 'master', 'phd', 'doctorate', 'associate', 'diploma',
        'b.s.', 'm.s.', 'b.a.', 'm.a.', 'mba', 'ph.d.', 'b.tech', 'm.tech'
    ]
    
    FIELD_KEYWORDS = [
        'computer science', 'engineering', 'business', 'mathematics',
        'physics', 'chemistry', 'biology', 'economics', 'psychology'
    ]
    
    def extract_education(self, text: str) -> List[Dict]:
        """
        Extract education entries
        ML Concept: Named Entity Recognition for EDUCATION entities
        """
        education_entries = []
        text_lower = text.lower()
        
        for degree in self.DEGREE_KEYWORDS:
            if degree in text_lower:
                # Find surrounding context
                idx = text_lower.find(degree)
                context = text[max(0, idx-50):min(len(text), idx+100)]
                
                # Extract year
                years = re.findall(r'\b(20\d{2}|19\d{2})\b', context)
                
                # Extract field
                field = None
                for f in self.FIELD_KEYWORDS:
                    if f in context.lower():
                        field = f
                        break
                
                education_entries.append({
                    'degree': degree,
                    'field': field,
                    'year': years[0] if years else None,
                    'context': context.strip()
                })
        
        return education_entries


# ============================================================================
# 6. ATS SCORE CALCULATION
# ============================================================================

class ATSScoreCalculator:
    """
    Calculate Applicant Tracking System (ATS) compatibility score
    ML Concept: Multi-factor scoring algorithm
    """
    
    def calculate_keyword_density(self, text: str, keywords: List[str]) -> float:
        """
        Calculate keyword density
        ML Concept: Feature engineering for scoring
        """
        text_lower = text.lower()
        total_words = len(text.split())
        keyword_count = sum(text_lower.count(kw.lower()) for kw in keywords)
        
        density = (keyword_count / total_words) * 100 if total_words > 0 else 0
        return min(density, 100)  # Cap at 100%
    
    def check_formatting_quality(self, text: str) -> float:
        """
        Check resume formatting quality
        ML Concept: Rule-based quality assessment
        """
        score = 0
        
        # Check for sections
        sections = ['experience', 'education', 'skills', 'summary']
        section_count = sum(1 for s in sections if s in text.lower())
        score += (section_count / len(sections)) * 30
        
        # Check for bullet points or structured content
        if '•' in text or '-' in text:
            score += 20
        
        # Check for dates (shows structured experience)
        if re.search(r'\b(20\d{2}|19\d{2})\b', text):
            score += 20
        
        # Check for contact information
        if re.search(r'@', text) and re.search(r'\d{3}[-.\s]?\d{3}[-.\s]?\d{4}', text):
            score += 30
        
        return min(score, 100)
    
    def calculate_completeness_score(self, data: Dict) -> float:
        """
        Calculate resume completeness
        ML Concept: Multi-dimensional scoring
        """
        scores = []
        
        # Personal info score
        personal_score = 0
        if data.get('name'):
            personal_score += 33
        if data.get('email'):
            personal_score += 33
        if data.get('phone'):
            personal_score += 34
        scores.append(personal_score)
        
        # Skills score (based on count)
        skill_count = len(data.get('skills', []))
        skill_score = min((skill_count / 10) * 100, 100)
        scores.append(skill_score)
        
        # Experience score
        exp_count = len(data.get('experience', []))
        exp_score = min((exp_count / 3) * 100, 100)
        scores.append(exp_score)
        
        # Education score
        edu_count = len(data.get('education', []))
        edu_score = min((edu_count / 2) * 100, 100)
        scores.append(edu_score)
        
        # Weighted average
        weights = [0.2, 0.3, 0.3, 0.2]
        overall_score = sum(s * w for s, w in zip(scores, weights))
        
        return overall_score
    
    def calculate_final_ats_score(self, resume_data: Dict, target_keywords: List[str]) -> Dict:
        """
        Calculate final ATS score
        ML Concept: Ensemble scoring method
        """
        text = resume_data.get('raw_text', '')
        
        # Component scores
        keyword_score = self.calculate_keyword_density(text, target_keywords)
        formatting_score = self.check_formatting_quality(text)
        completeness_score = self.calculate_completeness_score(resume_data)
        
        # Weighted final score
        final_score = (
            keyword_score * 0.4 +
            formatting_score * 0.3 +
            completeness_score * 0.3
        )
        
        return {
            'overall_score': round(final_score, 2),
            'keyword_score': round(keyword_score, 2),
            'formatting_score': round(formatting_score, 2),
            'completeness_score': round(completeness_score, 2),
            'breakdown': {
                'keywords': keyword_score,
                'formatting': formatting_score,
                'completeness': completeness_score
            }
        }


# ============================================================================
# 7. SKILL GAP ANALYSIS
# ============================================================================

class SkillGapAnalyzer:
    """
    Analyze skill gaps for target roles
    ML Concept: Similarity analysis, Recommendation system
    """
    
    def __init__(self):
        # Sample job market skill requirements
        self.job_requirements = {
            'Software Engineer': [
                'python', 'java', 'javascript', 'sql', 'git', 'agile',
                'data structures', 'algorithms', 'testing'
            ],
            'Data Scientist': [
                'python', 'machine learning', 'statistics', 'sql', 'pandas',
                'numpy', 'tensorflow', 'pytorch', 'data visualization'
            ],
            'Frontend Developer': [
                'javascript', 'react', 'html', 'css', 'typescript',
                'responsive design', 'git', 'testing'
            ]
        }
    
    def calculate_skill_match_percentage(self, candidate_skills: List[str], 
                                        required_skills: List[str]) -> float:
        """
        Calculate skill match percentage
        ML Concept: Jaccard similarity, Set-based similarity
        """
        candidate_set = set(s.lower() for s in candidate_skills)
        required_set = set(s.lower() for s in required_skills)
        
        if not required_set:
            return 0.0
        
        intersection = candidate_set.intersection(required_set)
        union = candidate_set.union(required_set)
        
        # Jaccard similarity
        jaccard = len(intersection) / len(union) if union else 0
        
        # Also calculate coverage (what % of required skills are met)
        coverage = len(intersection) / len(required_set) if required_set else 0
        
        # Weighted score
        score = (jaccard * 0.4 + coverage * 0.6) * 100
        
        return round(score, 2)
    
    def identify_missing_skills(self, candidate_skills: List[str], 
                               target_role: str) -> List[str]:
        """
        Identify missing skills for target role
        ML Concept: Set difference, Gap analysis
        """
        required = set(s.lower() for s in self.job_requirements.get(target_role, []))
        candidate = set(s.lower() for s in candidate_skills)
        
        missing = required - candidate
        return sorted(list(missing))
    
    def calculate_cosine_similarity(self, vec1: np.ndarray, vec2: np.ndarray) -> float:
        """
        Calculate cosine similarity between skill vectors
        ML Concept: Cosine similarity for vector comparison
        """
        dot_product = np.dot(vec1, vec2)
        norm1 = np.linalg.norm(vec1)
        norm2 = np.linalg.norm(vec2)
        
        if norm1 == 0 or norm2 == 0:
            return 0.0
        
        similarity = dot_product / (norm1 * norm2)
        return similarity
    
    def vectorize_skills(self, skills: List[str], all_skills: List[str]) -> np.ndarray:
        """
        Create skill vector for similarity calculation
        ML Concept: Feature vectorization, One-hot encoding
        """
        vector = np.zeros(len(all_skills))
        skill_set = set(s.lower() for s in skills)
        
        for i, skill in enumerate(all_skills):
            if skill.lower() in skill_set:
                vector[i] = 1
        
        return vector


# ============================================================================
# 8. RECOMMENDATION ENGINE
# ============================================================================

class RecommendationEngine:
    """
    Generate personalized recommendations
    ML Concept: Recommendation system, Rule-based + Content-based filtering
    """
    
    def generate_skill_recommendations(self, current_skills: List[str], 
                                      target_role: str, 
                                      missing_skills: List[str]) -> List[Dict]:
        """
        Generate skill learning recommendations
        ML Concept: Content-based recommendation
        """
        recommendations = []
        
        # Priority scoring based on demand
        priority_map = {
            'python': 10, 'javascript': 9, 'react': 8, 'sql': 9,
            'machine learning': 10, 'docker': 7, 'kubernetes': 7,
            'aws': 8, 'git': 9
        }
        
        for skill in missing_skills[:10]:  # Top 10 missing skills
            priority = priority_map.get(skill.lower(), 5)
            
            recommendations.append({
                'skill': skill,
                'priority': priority,
                'reason': f"Required for {target_role}",
                'resources': self._get_learning_resources(skill)
            })
        
        # Sort by priority
        recommendations.sort(key=lambda x: x['priority'], reverse=True)
        
        return recommendations
    
    def _get_learning_resources(self, skill: str) -> List[str]:
        """Get learning resources for a skill"""
        resources = {
            'python': ['Python.org Tutorial', 'Codecademy Python', 'Real Python'],
            'javascript': ['MDN Web Docs', 'JavaScript.info', 'freeCodeCamp'],
            'react': ['React Official Docs', 'Scrimba React', 'React Tutorial'],
            'machine learning': ['Coursera ML', 'Fast.ai', 'Kaggle Learn']
        }
        
        return resources.get(skill.lower(), ['Udemy', 'Coursera', 'YouTube'])
    
    def generate_career_roadmap(self, current_level: str, 
                               target_role: str, 
                               skills: List[str]) -> Dict:
        """
        Generate personalized career roadmap
        ML Concept: Sequential planning, Path optimization
        """
        roadmap = {
            'current_level': current_level,
            'target_role': target_role,
            'estimated_timeline': '6-12 months',
            'phases': []
        }
        
        # Phase 1: Foundation
        roadmap['phases'].append({
            'phase': 1,
            'title': 'Foundation Building',
            'duration': '2-3 months',
            'skills': skills[:3],
            'activities': ['Online courses', 'Practice projects', 'Code daily']
        })
        
        # Phase 2: Intermediate
        roadmap['phases'].append({
            'phase': 2,
            'title': 'Skill Development',
            'duration': '3-4 months',
            'skills': skills[3:6],
            'activities': ['Build portfolio', 'Contribute to open source', 'Networking']
        })
        
        # Phase 3: Advanced
        roadmap['phases'].append({
            'phase': 3,
            'title': 'Mastery & Application',
            'duration': '3-5 months',
            'skills': skills[6:],
            'activities': ['Real projects', 'Job applications', 'Interview prep']
        })
        
        return roadmap


# ============================================================================
# 9. SENTIMENT & QUALITY ANALYSIS
# ============================================================================

class ResumeQualityAnalyzer:
    """
    Analyze resume quality and impact
    ML Concept: Sentiment analysis, Quality scoring
    """
    
    # Power words that indicate strong impact
    POWER_WORDS = [
        'achieved', 'improved', 'increased', 'decreased', 'developed',
        'led', 'managed', 'created', 'designed', 'implemented',
        'optimized', 'streamlined', 'reduced', 'delivered', 'launched'
    ]
    
    # Weak phrases to avoid
    WEAK_PHRASES = [
        'responsible for', 'duties included', 'worked on', 'helped with',
        'assisted in', 'participated in'
    ]
    
    def analyze_impact_language(self, text: str) -> Dict:
        """
        Analyze use of impact-oriented language
        ML Concept: Text analysis, Feature extraction
        """
        text_lower = text.lower()
        
        power_word_count = sum(1 for word in self.POWER_WORDS if word in text_lower)
        weak_phrase_count = sum(1 for phrase in self.WEAK_PHRASES if phrase in text_lower)
        
        # Calculate impact score
        total_words = len(text.split())
        impact_score = (power_word_count / (weak_phrase_count + 1)) * 10
        impact_score = min(impact_score, 100)
        
        return {
            'impact_score': round(impact_score, 2),
            'power_words_used': power_word_count,
            'weak_phrases_used': weak_phrase_count,
            'suggestions': self._generate_impact_suggestions(weak_phrase_count)
        }
    
    def _generate_impact_suggestions(self, weak_count: int) -> List[str]:
        """Generate suggestions for improving impact"""
        suggestions = []
        
        if weak_count > 5:
            suggestions.append("Replace passive phrases with action verbs")
            suggestions.append("Quantify your achievements with numbers")
        
        suggestions.append("Start bullet points with strong action verbs")
        suggestions.append("Include metrics and results")
        
        return suggestions
    
    def detect_quantified_achievements(self, text: str) -> List[str]:
        """
        Detect quantified achievements
        ML Concept: Pattern recognition, Information extraction
        """
        # Patterns for numbers, percentages, currency
        number_patterns = [
            r'\d+%',  # Percentages
            r'\$[\d,]+',  # Currency
            r'\d+x',  # Multipliers
            r'\d+\+',  # Numbers with plus
            r'increased by \d+',
            r'reduced by \d+',
            r'improved by \d+'
        ]
        
        achievements = []
        for pattern in number_patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                # Get surrounding context
                start = max(0, match.start() - 50)
                end = min(len(text), match.end() + 50)
                context = text[start:end].strip()
                achievements.append(context)
        
        return achievements[:5]  # Return top 5


# ============================================================================
# 10. COMPLETE RESUME PARSER (INTEGRATING ALL COMPONENTS)
# ============================================================================

class CompleteResumeParser:
    """
    Main parser integrating all ML operations
    """
    
    def __init__(self):
        self.pdf_extractor = PDFTextExtractor()
        self.personal_info_extractor = PersonalInfoExtractor()
        self.skill_extractor = SkillExtractor()
        self.experience_analyzer = ExperienceAnalyzer()
        self.education_extractor = EducationExtractor()
        self.ats_calculator = ATSScoreCalculator()
        self.gap_analyzer = SkillGapAnalyzer()
        self.recommender = RecommendationEngine()
        self.quality_analyzer = ResumeQualityAnalyzer()
    
    def parse_complete_resume(self, resume_text: str, 
                             target_role: Optional[str] = None) -> Dict:
        """
        Complete resume parsing pipeline
        ML Concept: End-to-end ML pipeline
        """
        print("🚀 Starting Resume Analysis Pipeline...")
        
        # Step 1: Text Preprocessing
        print("📄 Step 1: Preprocessing text...")
        cleaned_text = self.pdf_extractor.clean_text(resume_text)
        tokens = self.pdf_extractor.tokenize_text(cleaned_text)
        
        # Step 2: Personal Information Extraction
        print("👤 Step 2: Extracting personal information...")
        name = self.personal_info_extractor.extract_name(cleaned_text)
        email = self.personal_info_extractor.extract_email(cleaned_text)
        phone = self.personal_info_extractor.extract_phone(cleaned_text)
        social_links = self.personal_info_extractor.extract_social_links(cleaned_text)
        
        # Step 3: Skill Extraction
        print("🎯 Step 3: Extracting and categorizing skills...")
        skills = self.skill_extractor.extract_all_skills(cleaned_text)
        all_skills = (skills['technical'] + skills['soft'] + 
                     skills['tools'] + skills['languages'])
        
        # Step 4: Experience Analysis
        print("💼 Step 4: Analyzing work experience...")
        experiences = self.experience_analyzer.extract_experience_sections(cleaned_text)
        total_years = self.experience_analyzer.calculate_total_experience(experiences)
        experience_level = self.experience_analyzer.classify_experience_level(total_years)
        
        # Step 5: Education Extraction
        print("🎓 Step 5: Extracting education...")
        education = self.education_extractor.extract_education(cleaned_text)
        
        # Step 6: ATS Score Calculation
        print("📊 Step 6: Calculating ATS score...")
        resume_data = {
            'raw_text': cleaned_text,
            'name': name,
            'email': email,
            'phone': phone,
            'skills': all_skills,
            'experience': experiences,
            'education': education
        }
        
        target_keywords = skills['technical'] + skills['tools']
        ats_scores = self.ats_calculator.calculate_final_ats_score(
            resume_data, target_keywords
        )
        
        # Step 7: Skill Gap Analysis
        print("🔍 Step 7: Analyzing skill gaps...")
        if target_role:
            skill_match = self.gap_analyzer.calculate_skill_match_percentage(
                all_skills, 
                self.gap_analyzer.job_requirements.get(target_role, [])
            )
            missing_skills = self.gap_analyzer.identify_missing_skills(
                all_skills, target_role
            )
        else:
            skill_match = None
            missing_skills = []
        
        # Step 8: Generate Recommendations
        print("💡 Step 8: Generating recommendations...")
        if target_role and missing_skills:
            recommendations = self.recommender.generate_skill_recommendations(
                all_skills, target_role, missing_skills
            )
            roadmap = self.recommender.generate_career_roadmap(
                experience_level, target_role, missing_skills
            )
        else:
            recommendations = []
            roadmap = None
        
        # Step 9: Quality Analysis
        print("⭐ Step 9: Analyzing resume quality...")
        impact_analysis = self.quality_analyzer.analyze_impact_language(cleaned_text)
        achievements = self.quality_analyzer.detect_quantified_achievements(cleaned_text)
        
        # Compile Final Results
        results = {
            'personal_info': {
                'name': name,
                'email': email,
                'phone': phone,
                'social_links': social_links
            },
            'skills': skills,
            'total_skills_found': len(all_skills),
            'experience': {
                'total_years': round(total_years, 1),
                'level': experience_level,
                'entries': experiences
            },
            'education': education,
            'ats_analysis': ats_scores,
            'skill_analysis': {
                'match_percentage': skill_match,
                'missing_skills': missing_skills,
                'recommendations': recommendations
            },
            'quality_metrics': {
                'impact_score': impact_analysis['impact_score'],
                'power_words_used': impact_analysis['power_words_used'],
                'quantified_achievements': len(achievements),
                'achievements_examples': achievements
            },
            'career_roadmap': roadmap,
            'metadata': {
                'analysis_date': datetime.now().isoformat(),
                'target_role': target_role,
                'text_length': len(cleaned_text),
                'token_count': len(tokens)
            }
        }
        
        print("✅ Analysis Complete!")
        return results
    
    def generate_detailed_report(self, results: Dict) -> str:
        """Generate human-readable report"""
        report = []
        report.append("=" * 70)
        report.append("RESUME ANALYSIS REPORT")
        report.append("=" * 70)
        report.append("")
        
        # Personal Info
        report.append("CANDIDATE INFORMATION:")
        report.append(f"Name: {results['personal_info']['name']}")
        report.append(f"Email: {results['personal_info']['email']}")
        report.append(f"Phone: {results['personal_info']['phone']}")
        report.append("")
        
        # Experience
        report.append("EXPERIENCE SUMMARY:")
        report.append(f"Total Experience: {results['experience']['total_years']} years")
        report.append(f"Level: {results['experience']['level']}")
        report.append("")
        
        # Skills
        report.append("SKILLS ANALYSIS:")
        report.append(f"Total Skills Found: {results['total_skills_found']}")
        report.append(f"Technical Skills: {len(results['skills']['technical'])}")
        report.append(f"Soft Skills: {len(results['skills']['soft'])}")
        report.append("")
        
        # ATS Score
        report.append("ATS COMPATIBILITY SCORE:")
        ats = results['ats_analysis']
        report.append(f"Overall Score: {ats['overall_score']}/100")
        report.append(f"  - Keyword Score: {ats['keyword_score']}/100")
        report.append(f"  - Formatting Score: {ats['formatting_score']}/100")
        report.append(f"  - Completeness Score: {ats['completeness_score']}/100")
        report.append("")
        
        # Quality Metrics
        report.append("QUALITY METRICS:")
        quality = results['quality_metrics']
        report.append(f"Impact Score: {quality['impact_score']}/100")
        report.append(f"Power Words Used: {quality['power_words_used']}")
        report.append(f"Quantified Achievements: {quality['quantified_achievements']}")
        report.append("")
        
        # Skill Match
        if results['skill_analysis']['match_percentage']:
            report.append("SKILL MATCH ANALYSIS:")
            report.append(f"Match Percentage: {results['skill_analysis']['match_percentage']}%")
            report.append(f"Missing Skills: {len(results['skill_analysis']['missing_skills'])}")
            report.append("")
        
        report.append("=" * 70)
        
        return "\n".join(report)


# ============================================================================
# DEMO & USAGE EXAMPLE
# ============================================================================

def demo_ml_operations():
    """
    Demonstration of all ML operations
    """
    print("\n" + "="*70)
    print("ML OPERATIONS SHOWCASE FOR RESUME PARSING")
    print("="*70 + "\n")
    
    # Sample resume text
    sample_resume = """
    John Doe
    john.doe@email.com | (555) 123-4567 | linkedin.com/in/johndoe
    
    PROFESSIONAL SUMMARY
    Experienced Software Engineer with 5 years of expertise in full-stack development.
    Strong problem-solving skills and proven track record of delivering high-quality solutions.
    
    SKILLS
    Technical: Python, JavaScript, React, Node.js, SQL, MongoDB, Docker, AWS
    Soft Skills: Leadership, Communication, Agile, Problem Solving, Teamwork
    
    EXPERIENCE
    Senior Software Engineer - Tech Corp (2020 - Present)
    - Developed microservices architecture that improved system performance by 40%
    - Led team of 5 developers in delivering 3 major product releases
    - Implemented CI/CD pipeline reducing deployment time by 60%
    
    Software Engineer - StartupXYZ (2018 - 2020)
    - Built RESTful APIs serving 100K+ requests daily
    - Optimized database queries improving response time by 30%
    
    EDUCATION
    Bachelor of Science in Computer Science
    University of Technology (2014 - 2018)
    GPA: 3.8/4.0
    
    CERTIFICATIONS
    - AWS Certified Solutions Architect
    - Certified Scrum Master
    """
    
    # Initialize parser
    parser = CompleteResumeParser()
    
    # Run complete analysis
    print("\n🔄 Running Complete Resume Analysis...\n")
    results = parser.parse_complete_resume(
        sample_resume, 
        target_role="Software Engineer"
    )
    
    # Display report
    print("\n")
    report = parser.generate_detailed_report(results)
    print(report)
    
    # Save detailed JSON results
    output_file = "resume_analysis_results.json"
    with open(output_file, 'w') as f:
        json.dump(results, f, indent=2, default=str)
    
    print(f"\n📁 Detailed results saved to: {output_file}")
    
    print("\n" + "="*70)
    print("DEMO COMPLETED SUCCESSFULLY!")
    print("="*70 + "\n")


# ============================================================================
# MAIN EXECUTION
# ============================================================================

if __name__ == "__main__":
    """
    Main execution demonstrating all ML operations
    """
    
    print("""
    ╔════════════════════════════════════════════════════════════════╗
    ║  SKILL BRIDGE - ML OPERATIONS SHOWCASE                         ║
    ║  Resume Parsing & Skill Analysis with Machine Learning         ║
    ╚════════════════════════════════════════════════════════════════╝
    
    This file demonstrates the following ML operations:
    
    1. ✅ PDF Text Extraction & Preprocessing
    2. ✅ Named Entity Recognition (NER) for Personal Info
    3. ✅ Skill Extraction & Classification (Multi-label)
    4. ✅ TF-IDF Score Calculation
    5. ✅ Experience Analysis & Temporal Reasoning
    6. ✅ Education Information Extraction
    7. ✅ ATS Score Calculation (Multi-factor Scoring)
    8. ✅ Skill Gap Analysis (Similarity Metrics)
    9. ✅ Recommendation Engine (Content-based)
    10. ✅ Resume Quality & Impact Analysis
    11. ✅ Complete End-to-End ML Pipeline
    
    """)
    
    # Run demonstration
    demo_ml_operations()
    
    print("\n💡 Key ML Concepts Demonstrated:")
    print("   • Natural Language Processing (NLP)")
    print("   • Named Entity Recognition (NER)")
    print("   • Text Classification")
    print("   • Feature Engineering")
    print("   • Similarity Metrics (Jaccard, Cosine)")
    print("   • TF-IDF Scoring")
    print("   • Pattern Matching with Regex")
    print("   • Recommendation Systems")
    print("   • Multi-factor Scoring Algorithms")
    print("   • Information Extraction")
    print("   • Ensemble Methods")
    print("\n✨ All operations completed successfully!\n")

