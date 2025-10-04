import { db } from './db';
import { candidates, eligibilityRules } from './db/schema';
import { eq, and } from 'drizzle-orm';

export interface EligibilityRule {
  minDedicationLevel?: number;
  requireWeekendAvailability?: boolean;
  requiredSkills?: string[];
  maxAge?: number;
  minAge?: number;
  educationLevels?: string[];
}

export interface CandidateData {
  id: number;
  candidateId: string;
  name: string | null;
  email: string;
  education: string | null;
  age: number | null;
  skills: string | null;
  dedicationLevel: number | null;
  weekendAvailability: boolean | null;
  currentPhase: number;
  eligible: boolean;
  active: boolean;
}

export class EligibilityEngine {
  /**
   * Evaluate a candidate against all active eligibility rules
   */
  static async evaluateCandidate(candidateId: string): Promise<{
    eligible: boolean;
    reasons: string[];
    appliedRules: string[];
  }> {
    try {
      // Get candidate data
      const candidate = await db.query.candidates.findFirst({
        where: eq(candidates.candidateId, candidateId),
      });

      if (!candidate) {
        throw new Error('Candidate not found');
      }

      // Get all active eligibility rules
      const rules = await db.query.eligibilityRules.findMany({
        where: and(
          eq(eligibilityRules.active, true)
        ),
      });

      if (rules.length === 0) {
        // If no rules are defined, candidate is eligible by default
        return {
          eligible: true,
          reasons: ['No eligibility rules defined - candidate eligible by default'],
          appliedRules: [],
        };
      }

      const reasons: string[] = [];
      const appliedRules: string[] = [];
      let isEligible = true;

      // Evaluate against each rule
      for (const rule of rules) {
        const ruleResult = this.evaluateAgainstRule(candidate, rule.rules as EligibilityRule);
        
        appliedRules.push(rule.name);
        
        if (!ruleResult.eligible) {
          isEligible = false;
          reasons.push(...ruleResult.reasons.map(reason => `${rule.name}: ${reason}`));
        } else {
          reasons.push(`${rule.name}: Passed`);
        }
      }

      return {
        eligible: isEligible,
        reasons,
        appliedRules,
      };
    } catch (error) {
      console.error('Error evaluating candidate eligibility:', error);
      throw error;
    }
  }

  /**
   * Evaluate candidate against a specific rule
   */
  static evaluateAgainstRule(
    candidate: CandidateData,
    rule: EligibilityRule
  ): {
    eligible: boolean;
    reasons: string[];
  } {
    const reasons: string[] = [];
    let eligible = true;

    // Check minimum dedication level
    if (rule.minDedicationLevel && candidate.dedicationLevel !== null) {
      if (candidate.dedicationLevel < rule.minDedicationLevel) {
        eligible = false;
        reasons.push(`Dedication level ${candidate.dedicationLevel} is below required minimum ${rule.minDedicationLevel}`);
      } else {
        reasons.push(`Dedication level ${candidate.dedicationLevel} meets requirement`);
      }
    }

    // Check weekend availability requirement
    if (rule.requireWeekendAvailability && candidate.weekendAvailability !== null) {
      if (!candidate.weekendAvailability) {
        eligible = false;
        reasons.push('Weekend availability is required but candidate is not available');
      } else {
        reasons.push('Weekend availability requirement met');
      }
    }

    // Check required skills
    if (rule.requiredSkills && rule.requiredSkills.length > 0 && candidate.skills) {
      const candidateSkills = candidate.skills.toLowerCase();
      const missingSkills = rule.requiredSkills.filter(skill => 
        !candidateSkills.includes(skill.toLowerCase())
      );
      
      if (missingSkills.length > 0) {
        eligible = false;
        reasons.push(`Missing required skills: ${missingSkills.join(', ')}`);
      } else {
        reasons.push('All required skills present');
      }
    }

    // Check age limits
    if (candidate.age !== null) {
      if (rule.minAge && candidate.age < rule.minAge) {
        eligible = false;
        reasons.push(`Age ${candidate.age} is below minimum required age ${rule.minAge}`);
      } else if (rule.maxAge && candidate.age > rule.maxAge) {
        eligible = false;
        reasons.push(`Age ${candidate.age} exceeds maximum allowed age ${rule.maxAge}`);
      } else {
        reasons.push(`Age ${candidate.age} meets requirements`);
      }
    }

    // Check education level
    if (rule.educationLevels && rule.educationLevels.length > 0 && candidate.education) {
      const hasRequiredEducation = rule.educationLevels.some(level =>
        candidate.education?.toLowerCase().includes(level.toLowerCase())
      );
      
      if (!hasRequiredEducation) {
        eligible = false;
        reasons.push(`Education level '${candidate.education}' does not match required levels: ${rule.educationLevels.join(', ')}`);
      } else {
        reasons.push(`Education level '${candidate.education}' meets requirements`);
      }
    }

    return {
      eligible,
      reasons,
    };
  }

  /**
   * Update candidate eligibility status in database
   */
  static async updateCandidateEligibility(
    candidateId: string,
    eligible: boolean,
    reasons: string[]
  ): Promise<void> {
    try {
      await db.update(candidates)
        .set({
          eligible,
          active: eligible, // Deactivate ineligible candidates
          updatedAt: new Date(),
        })
        .where(eq(candidates.candidateId, candidateId));

      // Log the eligibility decision
      console.log(`Candidate ${candidateId} eligibility updated:`, {
        eligible,
        reasons: reasons.join('; '),
      });
    } catch (error) {
      console.error('Error updating candidate eligibility:', error);
      throw error;
    }
  }

  /**
   * Get eligibility statistics
   */
  static async getEligibilityStats(): Promise<{
    total: number;
    eligible: number;
    ineligible: number;
    pending: number;
  }> {
    try {
      const allCandidates = await db.query.candidates.findMany({
        where: eq(candidates.currentPhase, 2),
      });

      const stats = {
        total: allCandidates.length,
        eligible: allCandidates.filter(c => c.eligible && c.active).length,
        ineligible: allCandidates.filter(c => !c.eligible || !c.active).length,
        pending: allCandidates.filter(c => c.eligible === null).length,
      };

      return stats;
    } catch (error) {
      console.error('Error getting eligibility stats:', error);
      throw error;
    }
  }

  /**
   * Bulk evaluate all candidates in Phase 2
   */
  static async bulkEvaluateCandidates(): Promise<{
    processed: number;
    eligible: number;
    ineligible: number;
    errors: string[];
  }> {
    const errors: string[] = [];
    let processed = 0;
    let eligible = 0;
    let ineligible = 0;

    try {
      // Get all candidates in Phase 2
      const candidatesInPhase2 = await db.query.candidates.findMany({
        where: and(
          eq(candidates.currentPhase, 2),
          eq(candidates.active, true)
        ),
      });

      for (const candidate of candidatesInPhase2) {
        try {
          const evaluation = await this.evaluateCandidate(candidate.candidateId);
          
          await this.updateCandidateEligibility(
            candidate.candidateId,
            evaluation.eligible,
            evaluation.reasons
          );

          processed++;
          if (evaluation.eligible) {
            eligible++;
          } else {
            ineligible++;
          }
        } catch (error) {
          const errorMsg = `Error processing candidate ${candidate.candidateId}: ${error}`;
          errors.push(errorMsg);
          console.error(errorMsg);
        }
      }

      return {
        processed,
        eligible,
        ineligible,
        errors,
      };
    } catch (error) {
      console.error('Error in bulk evaluation:', error);
      throw error;
    }
  }
}
