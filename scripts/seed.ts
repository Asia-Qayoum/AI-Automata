import { db } from '../lib/db';
import { candidates, emailTemplates, eligibilityRules } from '../lib/db/schema';

async function seedDatabase() {
  console.log('🌱 Starting database seed...');

  try {
    // Seed eligibility rules
    console.log('📋 Seeding eligibility rules...');
    await db.insert(eligibilityRules).values([
      {
        name: 'Standard Eligibility',
        description: 'Basic eligibility criteria for internship candidates',
        rules: {
          minDedicationLevel: 3,
          requireWeekendAvailability: false,
          requiredSkills: ['communication', 'teamwork'],
          maxAge: 30,
          minAge: 18,
          educationLevels: ['High School', 'Associate Degree', 'Bachelor\'s Degree', 'Currently Enrolled']
        },
        active: true,
      },
      {
        name: 'High Performance',
        description: 'Stricter criteria for high-performance roles',
        rules: {
          minDedicationLevel: 4,
          requireWeekendAvailability: true,
          requiredSkills: ['leadership', 'problem-solving', 'communication'],
          maxAge: 25,
          minAge: 20,
          educationLevels: ['Bachelor\'s Degree', 'Master\'s Degree']
        },
        active: true,
      }
    ]);

    // Seed email templates
    console.log('📧 Seeding email templates...');
    await db.insert(emailTemplates).values([
      {
        name: 'Phase 1 Completion',
        subject: 'Welcome to CrewSelect - Phase 2',
        body: 'Congratulations on completing Phase 1! Click the link to start Phase 2.',
        phase: 1,
        active: true,
      },
      {
        name: 'Quiz Invitation',
        subject: 'Phase 3 Quiz - CrewSelect',
        body: 'You\'re ready for the quiz! Click the link to start.',
        phase: 3,
        active: true,
      },
      {
        name: 'Video Submission',
        subject: 'Phase 4: Video Submission - CrewSelect',
        body: 'Final phase! Submit your video to complete the process.',
        phase: 4,
        active: true,
      },
      {
        name: 'Final Approval',
        subject: 'Congratulations! - CrewSelect Final Interview',
        body: 'You\'ve been selected for the final interview!',
        phase: 5,
        active: true,
      }
    ]);

    // Seed sample candidates for testing
    console.log('👥 Seeding sample candidates...');
    await db.insert(candidates).values([
      {
        candidateId: 'CS-TEST-001',
        email: 'test1@example.com',
        name: 'John Doe',
        education: 'Bachelor\'s Degree',
        city: 'New York',
        age: 22,
        institution: 'New York University',
        whatsapp: '+1-555-0123',
        heardAboutUs: 'Through university career center',
        currentPhase: 1,
        eligible: true,
        active: true,
      },
      {
        candidateId: 'CS-TEST-002',
        email: 'test2@example.com',
        name: 'Jane Smith',
        education: 'Master\'s Degree',
        city: 'San Francisco',
        age: 24,
        institution: 'Stanford University',
        whatsapp: '+1-555-0124',
        heardAboutUs: 'LinkedIn job posting',
        currentPhase: 2,
        skills: 'JavaScript, React, Node.js, Python, Communication, Leadership',
        achievements: 'Led a team of 5 developers on a successful startup project',
        positiveSides: 'Great communication skills, natural leader, quick learner',
        weakSides: 'Sometimes takes on too much work, perfectionist tendencies',
        dedicationLevel: 5,
        weekendAvailability: true,
        eligible: true,
        active: true,
      }
    ]);

    console.log('✅ Database seeded successfully!');
    console.log('\n📊 Seed Summary:');
    console.log('- 2 eligibility rules created');
    console.log('- 4 email templates created');
    console.log('- 2 sample candidates created');
    console.log('\n🚀 You can now test the application!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase()
  .then(() => {
    console.log('\n🎉 Seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding failed:', error);
    process.exit(1);
  });
