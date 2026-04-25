const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Document = require('../models/Document');
const { Category, Bookmark, Analytics } = require('../models/index');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/coict_repository');
  console.log('MongoDB connected for seeding');
};

const categories = [
  { name: 'Thesis', slug: 'thesis', description: 'Undergraduate and postgraduate thesis works', icon: '🎓', color: '#6366f1' },
  { name: 'Research Paper', slug: 'research-paper', description: 'Peer-reviewed academic research papers', icon: '📄', color: '#0ea5e9' },
  { name: 'Project Report', slug: 'project-report', description: 'Final year project reports', icon: '📋', color: '#10b981' },
  { name: 'Conference Paper', slug: 'conference-paper', description: 'Papers presented at conferences', icon: '🏛️', color: '#f59e0b' },
  { name: 'Journal Article', slug: 'journal-article', description: 'Published journal articles', icon: '📰', color: '#ef4444' },
  { name: 'Technical Report', slug: 'technical-report', description: 'Technical and industry reports', icon: '⚙️', color: '#8b5cf6' }
];

const departments = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Telecommunications',
  'Electrical Engineering',
  'Mathematics & Statistics',
  'Data Science & AI'
];

const sampleDocuments = [
  {
    title: 'Machine Learning Approaches for Swahili Natural Language Processing',
    abstract: 'This research explores the application of machine learning techniques to process Swahili text. We investigate transformer-based models and their effectiveness on low-resource African languages, proposing novel preprocessing strategies that improve accuracy by 23% over baseline methods.',
    authors: ['Amina Hassan', 'Dr. Joseph Mkwawa'],
    keywords: ['machine learning', 'nlp', 'swahili', 'transformer', 'african languages'],
    department: 'Computer Science & Engineering',
    year: 2024,
    views: 342,
    downloads: 89,
    status: 'approved',
    tags: ['AI', 'NLP', 'Africa']
  },
  {
    title: 'Blockchain-Based Academic Credential Verification System for East African Universities',
    abstract: 'A novel blockchain solution for verifying academic credentials across East African universities. This paper presents a distributed ledger architecture that eliminates certificate fraud while maintaining data privacy through zero-knowledge proofs.',
    authors: ['Emmanuel Osei', 'Faith Wanjiku', 'Prof. Zuberi Kamau'],
    keywords: ['blockchain', 'credential verification', 'east africa', 'distributed ledger', 'security'],
    department: 'Information Technology',
    year: 2024,
    views: 518,
    downloads: 143,
    status: 'approved',
    tags: ['Blockchain', 'Security', 'EdTech']
  },
  {
    title: 'IoT-Based Smart Agriculture Monitoring System for Smallholder Farmers in Tanzania',
    abstract: 'This project presents a low-cost IoT system designed for Tanzanian smallholder farmers. The system monitors soil moisture, temperature, and crop health using affordable sensors connected to a mobile application, resulting in 31% yield improvement in field trials.',
    authors: ['Grace Mwangi', 'David Ochieng'],
    keywords: ['iot', 'smart agriculture', 'tanzania', 'sensors', 'mobile'],
    department: 'Electronics & Telecommunications',
    year: 2023,
    views: 289,
    downloads: 67,
    status: 'approved',
    tags: ['IoT', 'Agriculture', 'Tanzania']
  },
  {
    title: 'Deep Learning for Malaria Parasite Detection in Blood Smear Images',
    abstract: 'We present a convolutional neural network (CNN) architecture for automated malaria parasite detection in Giemsa-stained blood smear images. Our model achieves 97.4% accuracy, outperforming existing methods and offering a cost-effective diagnostic tool for resource-limited settings.',
    authors: ['Dr. Fatuma Abdallah', 'Mohamed Salim', 'Zawadi Petro'],
    keywords: ['deep learning', 'malaria', 'cnn', 'medical imaging', 'healthcare'],
    department: 'Computer Science & Engineering',
    year: 2023,
    views: 631,
    downloads: 178,
    status: 'approved',
    tags: ['Healthcare', 'AI', 'CNN']
  },
  {
    title: 'Renewable Energy Optimization for Off-Grid Communities in Sub-Saharan Africa',
    abstract: 'This study models and optimizes hybrid renewable energy systems (solar-wind-battery) for off-grid rural communities. Using genetic algorithm optimization, we demonstrate 40% cost reduction compared to diesel generators while maintaining 99.2% power reliability.',
    authors: ['Patrick Nkosi', 'Dr. Beatrice Achieng'],
    keywords: ['renewable energy', 'optimization', 'solar', 'off-grid', 'africa'],
    department: 'Electrical Engineering',
    year: 2024,
    views: 412,
    downloads: 112,
    status: 'approved',
    tags: ['Energy', 'Africa', 'Sustainability']
  },
  {
    title: 'Statistical Analysis of COVID-19 Vaccination Rates and Economic Recovery in East Africa',
    abstract: 'This paper presents a longitudinal statistical analysis of COVID-19 vaccination rollout and economic indicators across six East African nations. Using panel data regression, we establish significant correlations between vaccination rates and GDP recovery trajectories.',
    authors: ['Lilian Nyambura', 'Prof. Ahmed Rashid'],
    keywords: ['covid-19', 'vaccination', 'statistics', 'east africa', 'economics'],
    department: 'Mathematics & Statistics',
    year: 2023,
    views: 267,
    downloads: 59,
    status: 'approved',
    tags: ['Public Health', 'Statistics', 'COVID']
  },
  {
    title: 'Federated Learning Framework for Privacy-Preserving Healthcare Data Analysis',
    abstract: 'We propose a federated learning framework enabling collaborative model training across multiple healthcare institutions without sharing sensitive patient data. Our approach achieves comparable accuracy to centralized learning while ensuring GDPR compliance and data sovereignty.',
    authors: ['Sophia Kiprotich', 'Dr. Emmanuel Banda'],
    keywords: ['federated learning', 'privacy', 'healthcare', 'distributed', 'gdpr'],
    department: 'Data Science & AI',
    year: 2024,
    views: 489,
    downloads: 134,
    status: 'approved',
    tags: ['AI', 'Privacy', 'Healthcare']
  },
  {
    title: 'Mobile Money Integration Challenges and Opportunities in Rural Tanzania',
    abstract: 'This research investigates barriers to mobile money adoption in rural Tanzanian communities. Through mixed-methods study with 847 participants, we identify infrastructure, literacy, and trust as primary barriers, proposing a culturally-sensitive adoption framework.',
    authors: ['Rachel Mwamba'],
    keywords: ['mobile money', 'fintech', 'tanzania', 'rural', 'adoption'],
    department: 'Information Technology',
    year: 2023,
    views: 198,
    downloads: 42,
    status: 'approved',
    tags: ['FinTech', 'Tanzania', 'Mobile']
  }
];

const seed = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Document.deleteMany({}),
      Category.deleteMany({}),
      Bookmark.deleteMany({}),
      Analytics.deleteMany({})
    ]);

    console.log('Cleared existing data');

    // Create categories
    const createdCategories = await Category.insertMany(categories);
    console.log(`✅ Created ${createdCategories.length} categories`);

    // Create users
    const salt = await bcrypt.genSalt(12);
    const hashedPass = await bcrypt.hash('password123', salt);

    const users = await User.create([
      {
        name: 'Admin CoICT',
        email: 'admin@coict.ac.tz',
        password: 'password123',
        role: 'admin',
        department: 'Administration',
        isActive: true
      },
      {
        name: 'Dr. Sarah Mwangi',
        email: 'lecturer@coict.ac.tz',
        password: 'password123',
        role: 'lecturer',
        department: 'Computer Science & Engineering',
        bio: 'Associate Professor in Computer Science with 12 years of research experience',
        isActive: true
      },
      {
        name: 'John Kibera',
        email: 'student@coict.ac.tz',
        password: 'password123',
        role: 'student',
        department: 'Information Technology',
        studentId: 'IT2021001',
        isActive: true
      },
      {
        name: 'Amina Hassan',
        email: 'amina@coict.ac.tz',
        password: 'password123',
        role: 'student',
        department: 'Computer Science & Engineering',
        studentId: 'CS2020042',
        isActive: true
      }
    ]);

    console.log(`✅ Created ${users.length} users`);

    // Create documents
    const thesisCategory = createdCategories.find(c => c.slug === 'thesis');
    const researchCategory = createdCategories.find(c => c.slug === 'research-paper');
    const projectCategory = createdCategories.find(c => c.slug === 'project-report');
    const journalCategory = createdCategories.find(c => c.slug === 'journal-article');

    const categoryAssignment = [
      thesisCategory, researchCategory, projectCategory,
      researchCategory, thesisCategory, journalCategory,
      researchCategory, projectCategory
    ];

    const uploaderAssignment = [
      users[3], users[2], users[2],
      users[1], users[3], users[1],
      users[2], users[3]
    ];

    const docs = await Promise.all(
      sampleDocuments.map((doc, i) =>
        Document.create({
          ...doc,
          category: categoryAssignment[i]._id,
          uploadedBy: uploaderAssignment[i]._id,
          fileUrl: 'https://www.africau.edu/images/default/sample.pdf',
          fileSize: Math.floor(Math.random() * 5000000) + 500000
        })
      )
    );

    console.log(`✅ Created ${docs.length} documents`);

    // Create some bookmarks
    await Bookmark.create([
      { user: users[2]._id, document: docs[0]._id },
      { user: users[2]._id, document: docs[3]._id },
      { user: users[3]._id, document: docs[1]._id },
    ]);

    console.log('✅ Created bookmarks');

    // Create analytics
    const analyticsData = docs.flatMap(doc =>
      Array.from({ length: Math.floor(doc.views / 10) }, () => ({
        document: doc._id,
        action: Math.random() > 0.7 ? 'download' : 'view',
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      }))
    );
    if (analyticsData.length > 0) {
      await Analytics.insertMany(analyticsData.slice(0, 100));
    }

    console.log('✅ Created analytics data');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('  Admin:    admin@coict.ac.tz / password123');
    console.log('  Lecturer: lecturer@coict.ac.tz / password123');
    console.log('  Student:  student@coict.ac.tz / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seed();
