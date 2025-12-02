"""
Resume Analysis - Analyze resume quality and generate insights
==============================================================

This module handles:
- ATS score calculation
- Skill gap analysis
- Quality metrics
- Recommendations generation
- Career insights

Usage:
    analyzer = ResumeAnalyzer()
    analysis = analyzer.analyze(parsed_resume, target_role="Software Engineer")
"""

import re
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, asdict
from collections import Counter


@dataclass
class ATSScore:
    """ATS compatibility score breakdown"""
    overall_score: float
    keyword_score: float
    formatting_score: float
    completeness_score: float
    breakdown: Dict[str, float]


@dataclass
class SkillGapAnalysis:
    """Skill gap analysis results"""
    match_percentage: float
    matched_skills: List[str]
    missing_skills: List[str]
    recommended_skills: List[str]


@dataclass
class QualityMetrics:
    """Resume quality metrics"""
    impact_score: float
    quantified_achievements: int
    power_words_count: int
    weak_phrases_count: int
    readability_score: float


@dataclass
class AnalysisResult:
    """Complete analysis result"""
    ats_score: ATSScore
    skill_gap: SkillGapAnalysis
    quality_metrics: QualityMetrics
    strengths: List[str]
    improvements: List[str]
    recommendations: List[str]
    experience_level: str


class ResumeAnalyzer:
    """
    Analyze resume quality and generate insights
    """
    
    # Job market requirements
    JOB_REQUIREMENTS = {
        'Software Engineer': [
            'python', 'java', 'javascript', 'sql', 'git', 'agile',
            'data structures', 'algorithms', 'testing', 'rest api'
        ],
        'Data Scientist': [
            'python', 'machine learning', 'statistics', 'sql', 'pandas',
            'numpy', 'tensorflow', 'data visualization', 'deep learning'
        ],
        'Frontend Developer': [
            'javascript', 'react', 'html', 'css', 'typescript',
            'responsive design', 'git', 'testing', 'webpack'
        ],
        'Backend Developer': [
            'python', 'java', 'node.js', 'sql', 'mongodb', 'rest api',
            'microservices', 'docker', 'git', 'testing'
        ],
        'Full Stack Developer': [
            'javascript', 'react', 'node.js', 'sql', 'html', 'css',
            'rest api', 'git', 'agile', 'testing'
        ],
        'DevOps Engineer': [
            'docker', 'kubernetes', 'aws', 'jenkins', 'git', 'linux',
            'terraform', 'ansible', 'ci/cd', 'monitoring'
        ],
        'ML Engineer': [
            'python', 'tensorflow', 'pytorch', 'machine learning',
            'deep learning', 'docker', 'kubernetes', 'mlops', 'sql'
        ]
    }
    
    # Power words indicating impact
    POWER_WORDS = [
        'achieved', 'improved', 'increased', 'decreased', 'developed',
        'led', 'managed', 'created', 'designed', 'implemented',
        'optimized', 'streamlined', 'reduced', 'delivered', 'launched',
        'built', 'architected', 'established', 'generated', 'exceeded',
        'accelerated', 'transformed', 'modernized', 'automated', 'scaled'
    ]
    
    # Weak phrases to avoid
    WEAK_PHRASES = [
        'responsible for', 'duties included', 'worked on', 'helped with',
        'assisted in', 'participated in', 'involved in', 'tasked with'
    ]
    
    def __init__(self):
        """Initialize analyzer"""
        pass
    
    def analyze(self, parsed_resume: Dict, target_role: Optional[str] = None) -> Dict:
        """
        Perform complete resume analysis
        
        Args:
            parsed_resume: Output from ResumeParser
            target_role: Target job role for analysis
            
        Returns:
            Complete analysis results
        """
        # Calculate ATS score
        ats_score = self._calculate_ats_score(parsed_resume)
        
        # Perform skill gap analysis
        skill_gap = self._analyze_skill_gap(parsed_resume, target_role)
        
        # Calculate quality metrics
        quality = self._calculate_quality_metrics(parsed_resume)
        
        # Determine experience level
        exp_level = self._determine_experience_level(parsed_resume)
        
        # Generate insights
        strengths = self._identify_strengths(parsed_resume, quality, skill_gap)
        improvements = self._identify_improvements(parsed_resume, quality, skill_gap)
        recommendations = self._generate_recommendations(skill_gap, exp_level, target_role)
        
        result = AnalysisResult(
            ats_score=ats_score,
            skill_gap=skill_gap,
            quality_metrics=quality,
            strengths=strengths,
            improvements=improvements,
            recommendations=recommendations,
            experience_level=exp_level
        )
        
        return asdict(result)
    
    def _calculate_ats_score(self, resume: Dict) -> ATSScore:
        """Calculate ATS compatibility score"""
        text = resume.get('raw_text', '')
        
        # 1. Keyword Score (presence of important keywords)
        all_skills = []
        skills_data = resume.get('skills', {})
        for category in ['technical', 'soft', 'tools']:
            all_skills.extend(skills_data.get(category, []))
        
        keyword_score = min((len(all_skills) / 15) * 100, 100)  # 15+ skills = 100
        
        # 2. Formatting Score
        formatting_score = 0
        
        # Check for clear sections
        sections = ['experience', 'education', 'skills']
        section_count = sum(1 for s in sections if s in text.lower())
        formatting_score += (section_count / len(sections)) * 30
        
        # Check for bullet points
        if '•' in text or text.count('-') > 3:
            formatting_score += 20
        
        # Check for dates
        if re.search(r'\b(20\d{2}|19\d{2})\b', text):
            formatting_score += 20
        
        # Check for contact info
        personal = resume.get('personal_info', {})
        if personal.get('email') and personal.get('phone'):
            formatting_score += 30
        
        formatting_score = min(formatting_score, 100)
        
        # 3. Completeness Score
        completeness_score = 0
        
        # Personal info (25%)
        if personal.get('name'):
            completeness_score += 8
        if personal.get('email'):
            completeness_score += 8
        if personal.get('phone'):
            completeness_score += 9
        
        # Skills (25%)
        skill_count = len(all_skills)
        completeness_score += min((skill_count / 10) * 25, 25)
        
        # Experience (30%)
        exp_count = len(resume.get('experience', []))
        completeness_score += min((exp_count / 2) * 30, 30)
        
        # Education (20%)
        edu_count = len(resume.get('education', []))
        completeness_score += min((edu_count / 1) * 20, 20)
        
        # Overall weighted score
        overall_score = (
            keyword_score * 0.35 +
            formatting_score * 0.30 +
            completeness_score * 0.35
        )
        
        return ATSScore(
            overall_score=round(overall_score, 1),
            keyword_score=round(keyword_score, 1),
            formatting_score=round(formatting_score, 1),
            completeness_score=round(completeness_score, 1),
            breakdown={
                'keywords': round(keyword_score, 1),
                'formatting': round(formatting_score, 1),
                'completeness': round(completeness_score, 1)
            }
        )
    
    def _analyze_skill_gap(self, resume: Dict, target_role: Optional[str]) -> SkillGapAnalysis:
        """Analyze skill gaps for target role"""
        # Get candidate skills
        skills_data = resume.get('skills', {})
        candidate_skills = []
        for category in ['technical', 'tools']:
            candidate_skills.extend(skills_data.get(category, []))
        
        candidate_set = set(s.lower() for s in candidate_skills)
        
        if not target_role or target_role not in self.JOB_REQUIREMENTS:
            # No target role, return basic analysis
            return SkillGapAnalysis(
                match_percentage=0.0,
                matched_skills=list(candidate_set),
                missing_skills=[],
                recommended_skills=[]
            )
        
        # Get required skills for role
        required = set(s.lower() for s in self.JOB_REQUIREMENTS[target_role])
        
        # Calculate matches
        matched = candidate_set.intersection(required)
        missing = required - candidate_set
        
        # Calculate match percentage
        match_pct = (len(matched) / len(required) * 100) if required else 0
        
        # Recommend top missing skills
        recommended = sorted(list(missing))[:8]  # Top 8
        
        return SkillGapAnalysis(
            match_percentage=round(match_pct, 1),
            matched_skills=sorted(list(matched)),
            missing_skills=sorted(list(missing)),
            recommended_skills=recommended
        )
    
    def _calculate_quality_metrics(self, resume: Dict) -> QualityMetrics:
        """Calculate resume quality metrics"""
        text = resume.get('raw_text', '').lower()
        
        # Count power words
        power_count = sum(1 for word in self.POWER_WORDS if word in text)
        
        # Count weak phrases
        weak_count = sum(1 for phrase in self.WEAK_PHRASES if phrase in text)
        
        # Calculate impact score
        impact_score = min((power_count / (weak_count + 1)) * 20, 100)
        
        # Count quantified achievements (numbers, percentages, currency)
        quantified = len(re.findall(r'\d+%|\$[\d,]+|\d+x|\d+\+', text))
        
        # Simple readability score (based on avg sentence length)
        sentences = re.split(r'[.!?]+', text)
        avg_words = sum(len(s.split()) for s in sentences) / len(sentences) if sentences else 0
        # Ideal: 15-20 words per sentence
        readability = 100 - abs(17.5 - avg_words) * 3
        readability = max(0, min(100, readability))
        
        return QualityMetrics(
            impact_score=round(impact_score, 1),
            quantified_achievements=quantified,
            power_words_count=power_count,
            weak_phrases_count=weak_count,
            readability_score=round(readability, 1)
        )
    
    def _determine_experience_level(self, resume: Dict) -> str:
        """Determine experience level"""
        experiences = resume.get('experience', [])
        
        # Calculate years of experience
        total_months = 0
        for exp in experiences:
            duration = exp.get('duration', '')
            # Extract years
            years = re.findall(r'\b(20\d{2}|19\d{2})\b', duration)
            if len(years) >= 2:
                try:
                    start = int(years[0])
                    end = int(years[-1]) if 'present' not in duration.lower() else 2024
                    total_months += (end - start) * 12
                except:
                    pass
        
        total_years = total_months / 12
        
        # Classify
        if total_years < 1:
            return "Entry Level"
        elif total_years < 3:
            return "Junior"
        elif total_years < 5:
            return "Mid-Level"
        elif total_years < 10:
            return "Senior"
        else:
            return "Expert/Lead"
    
    def _identify_strengths(self, resume: Dict, quality: QualityMetrics, 
                           skill_gap: SkillGapAnalysis) -> List[str]:
        """Identify resume strengths"""
        strengths = []
        
        # Check skill diversity
        skills_data = resume.get('skills', {})
        tech_count = len(skills_data.get('technical', []))
        if tech_count >= 8:
            strengths.append(f"Strong technical skill set with {tech_count} technical skills")
        
        # Check experience
        exp_count = len(resume.get('experience', []))
        if exp_count >= 3:
            strengths.append(f"Substantial work history with {exp_count} positions")
        
        # Check education
        edu = resume.get('education', [])
        if edu:
            degrees = [e['degree'] for e in edu if 'degree' in e]
            if any('master' in d.lower() or 'phd' in d.lower() for d in degrees):
                strengths.append("Advanced degree (Master's/PhD)")
        
        # Check quantified achievements
        if quality.quantified_achievements >= 3:
            strengths.append(f"Strong use of metrics with {quality.quantified_achievements} quantified achievements")
        
        # Check power words
        if quality.power_words_count >= 5:
            strengths.append("Impactful language with strong action verbs")
        
        # Check skill match
        if skill_gap.match_percentage >= 70:
            strengths.append(f"High skill alignment ({skill_gap.match_percentage}%) with target role")
        
        return strengths[:5]  # Top 5 strengths
    
    def _identify_improvements(self, resume: Dict, quality: QualityMetrics,
                              skill_gap: SkillGapAnalysis) -> List[str]:
        """Identify areas for improvement"""
        improvements = []
        
        # Check missing contact info
        personal = resume.get('personal_info', {})
        if not personal.get('linkedin'):
            improvements.append("Add LinkedIn profile for better visibility")
        if not personal.get('portfolio') and not personal.get('github'):
            improvements.append("Include portfolio or GitHub to showcase work")
        
        # Check summary
        if not resume.get('summary'):
            improvements.append("Add professional summary to highlight key qualifications")
        
        # Check quantified achievements
        if quality.quantified_achievements < 3:
            improvements.append("Add more quantified achievements with specific metrics")
        
        # Check weak phrases
        if quality.weak_phrases_count > 3:
            improvements.append("Replace passive phrases with strong action verbs")
        
        # Check skills
        skills_data = resume.get('skills', {})
        tech_count = len(skills_data.get('technical', []))
        if tech_count < 5:
            improvements.append("Expand technical skills section with relevant technologies")
        
        # Check experience descriptions
        experiences = resume.get('experience', [])
        if experiences:
            desc_counts = [len(exp.get('description', [])) for exp in experiences]
            if max(desc_counts) < 2:
                improvements.append("Add more detailed bullet points to experience entries")
        
        # Check missing skills for target role
        if skill_gap.missing_skills:
            top_missing = ', '.join(skill_gap.recommended_skills[:3])
            improvements.append(f"Consider learning: {top_missing}")
        
        return improvements[:5]  # Top 5 improvements
    
    def _generate_recommendations(self, skill_gap: SkillGapAnalysis, 
                                 exp_level: str, 
                                 target_role: Optional[str]) -> List[str]:
        """Generate personalized recommendations"""
        recommendations = []
        
        # Learning recommendations based on missing skills
        if skill_gap.recommended_skills:
            top_skills = skill_gap.recommended_skills[:3]
            recommendations.append(
                f"Prioritize learning: {', '.join(top_skills)} to improve role fit"
            )
        
        # Level-specific recommendations
        if exp_level in ["Entry Level", "Junior"]:
            recommendations.append("Build portfolio projects to demonstrate practical skills")
            recommendations.append("Contribute to open-source projects for experience")
            recommendations.append("Pursue relevant certifications to validate skills")
        elif exp_level in ["Mid-Level", "Senior"]:
            recommendations.append("Highlight leadership and mentoring experiences")
            recommendations.append("Emphasize project ownership and business impact")
            recommendations.append("Consider technical thought leadership (blogs, talks)")
        else:
            recommendations.append("Showcase strategic initiatives and team building")
            recommendations.append("Highlight cross-functional leadership")
            recommendations.append("Demonstrate industry expertise and innovation")
        
        # Role-specific recommendations
        if target_role:
            recommendations.append(f"Tailor resume keywords for {target_role} positions")
            recommendations.append(f"Study {target_role} job descriptions for common requirements")
        
        # General recommendations
        recommendations.append("Update resume regularly with latest achievements")
        recommendations.append("Keep format clean and ATS-friendly")
        
        return recommendations[:8]  # Top 8 recommendations


# ============================================================================
# USAGE EXAMPLE
# ============================================================================

def demo_analyzer():
    """Demonstrate the analyzer"""
    
    # Sample parsed resume (would come from ResumeParser)
    parsed_resume = {
        'personal_info': {
            'name': 'John Developer',
            'email': 'john@email.com',
            'phone': '(555) 123-4567',
            'linkedin': 'linkedin.com/in/johndeveloper',
            'github': None
        },
        'skills': {
            'technical': ['python', 'javascript', 'react', 'sql', 'git'],
            'soft': ['leadership', 'communication', 'agile'],
            'tools': ['docker', 'aws', 'jira'],
            'languages': ['english']
        },
        'experience': [
            {
                'role': 'Software Engineer',
                'company': 'TechCorp',
                'duration': '2020 - Present',
                'description': [
                    'Developed scalable APIs',
                    'Improved performance by 40%'
                ]
            },
            {
                'role': 'Junior Developer',
                'company': 'StartupXYZ',
                'duration': '2018 - 2020',
                'description': ['Built web applications']
            }
        ],
        'education': [
            {
                'degree': 'Bachelor of Science',
                'institution': 'University of Tech',
                'year': '2018',
                'field': 'computer science'
            }
        ],
        'summary': 'Experienced developer with expertise in full-stack development',
        'raw_text': 'John Developer john@email.com Software Engineer at TechCorp...',
        'metadata': {'total_words': 250}
    }
    
    # Create analyzer
    analyzer = ResumeAnalyzer()
    
    # Analyze resume
    print("=" * 70)
    print("RESUME ANALYSIS RESULTS")
    print("=" * 70)
    print()
    
    analysis = analyzer.analyze(parsed_resume, target_role="Software Engineer")
    
    # Display ATS Score
    print("ATS COMPATIBILITY SCORE:")
    ats = analysis['ats_score']
    print(f"  Overall: {ats['overall_score']}/100")
    print(f"  Keyword Score: {ats['keyword_score']}/100")
    print(f"  Formatting Score: {ats['formatting_score']}/100")
    print(f"  Completeness Score: {ats['completeness_score']}/100")
    print()
    
    # Display Skill Gap
    print("SKILL GAP ANALYSIS:")
    gap = analysis['skill_gap']
    print(f"  Match Percentage: {gap['match_percentage']}%")
    print(f"  Matched Skills: {len(gap['matched_skills'])}")
    print(f"  Missing Skills: {len(gap['missing_skills'])}")
    if gap['recommended_skills']:
        print(f"  Top Recommendations: {', '.join(gap['recommended_skills'][:3])}")
    print()
    
    # Display Quality Metrics
    print("QUALITY METRICS:")
    quality = analysis['quality_metrics']
    print(f"  Impact Score: {quality['impact_score']}/100")
    print(f"  Power Words: {quality['power_words_count']}")
    print(f"  Quantified Achievements: {quality['quantified_achievements']}")
    print(f"  Readability Score: {quality['readability_score']}/100")
    print()
    
    # Display Experience Level
    print(f"EXPERIENCE LEVEL: {analysis['experience_level']}")
    print()
    
    # Display Strengths
    print("STRENGTHS:")
    for i, strength in enumerate(analysis['strengths'], 1):
        print(f"  {i}. {strength}")
    print()
    
    # Display Improvements
    print("AREAS FOR IMPROVEMENT:")
    for i, improvement in enumerate(analysis['improvements'], 1):
        print(f"  {i}. {improvement}")
    print()
    
    # Display Recommendations
    print("RECOMMENDATIONS:")
    for i, rec in enumerate(analysis['recommendations'][:5], 1):
        print(f"  {i}. {rec}")
    print()
    
    print("=" * 70)
    
    return analysis


if __name__ == "__main__":
    """Run demo"""
    import json
    
    print("\n📊 RESUME ANALYZER DEMO\n")
    result = demo_analyzer()
    
    # Save to JSON
    with open('resume_analysis.json', 'w') as f:
        json.dump(result, f, indent=2)
    
    print("\n✅ Analysis saved to 'resume_analysis.json'\n")


