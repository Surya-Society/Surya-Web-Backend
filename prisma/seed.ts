// prisma/seed.ts
import { config } from 'dotenv';
import { resolve } from 'path';

// ✅ Charger .env depuis la racine
config({ path: resolve(process.cwd(), '.env') });

// ✅ Utiliser le prisma local (sans adapter)
import { prisma } from './prisma.js';

import { 
  TeamStatus, 
  Category, 
  EventStatus, 
  CommentStatus, 
  Role, 
  Status,
  GallerySection,
  GalleryItemType,
  NewsType,      // ✅ Ajout
  SolutionType,  // ✅ Ajout
  SolutionStatus,// ✅ Ajout
} from '../generated/prisma/index';
import argon2 from 'argon2';
import crypto from 'crypto';

async function main() {
  console.log('🌱 Seeding database...');
  console.log('📡 DATABASE_URL:', process.env.DATABASE_URL ? '✅ Définie' : '❌ Non définie');

  // ─── SUPER ADMIN 1 : Bassauth Chris (CEO) ──────────────────────────

  const chrisPassword = await argon2.hash('Surya2026!');

  const chris = await prisma.user.upsert({
    where: { email: 'chris.bassauth@surya.cg' },
    update: {},
    create: {
      email: 'chris.bassauth@surya.cg',
      password: chrisPassword,
      name: 'Bassaut Chris',
      role: Role.SUPER_ADMIN,
      status: Status.ACTIVE,
      mustChangePassword: true,
    },
  });
  console.log('✅ Super Admin (CEO) créé:', chris.email);

  // ─── SUPER ADMIN 2 : Ngapi Claude Baptiste (CTO) ──────────────────

  const ngapiPassword = await argon2.hash('Surya2026!');

  const ngapi = await prisma.user.upsert({
    where: { email: 'ngapi.claude@surya.cg' },
    update: {},
    create: {
      email: 'ngapi.claude@surya.cg',
      password: ngapiPassword,
      name: 'Ngapi Claude Baptiste',
      role: Role.SUPER_ADMIN,
      status: Status.ACTIVE,
      mustChangePassword: true,
    },
  });
  console.log('✅ Super Admin (CTO) créé:', ngapi.email);

  // ─── ADMIN SURYA ──────────────────────────────────────────────────

  const adminPassword = await argon2.hash('admin123');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@surya.cg' },
    update: {},
    create: {
      email: 'admin@surya.cg',
      password: adminPassword,
      name: 'Admin Surya',
      role: Role.ADMIN,
      status: Status.ACTIVE,
      mustChangePassword: true,
    },
  });
  console.log('✅ Admin créé:', admin.email);

  // ─── MEMBRES DE L'ÉQUIPE ───────────────────────────────────────────

  const teamMembers = [
    {
      name: 'Bassaut Chris',
      role: 'CEO & Co-fondateur',
      bio: 'Visionnaire passionné par l\'éducation et la technologie. 15 ans d\'expérience dans le secteur éducatif congolais.',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop&crop=face',
      social: { linkedin: 'https://linkedin.com/in/bassaut-chris', twitter: 'https://twitter.com/bassaut' },
      status: TeamStatus.ACTIVE,
      order: 1,
    },
    {
      name: 'Ngapi Claude Baptiste',
      role: 'CTO & Co-fondateur',
      bio: 'Architecte logiciel expert en Rust et systèmes distribués. Passionné par l\'innovation et la sécurité.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
      social: { linkedin: 'https://linkedin.com/in/ngapi-claude', github: 'https://github.com/ngapi', twitter: 'https://twitter.com/ngapi' },
      status: TeamStatus.ACTIVE,
      order: 2,
    },
    {
      name: 'Marie Kimbembé',
      role: 'Directrice Pédagogique',
      bio: 'Ancienne proviseure de lycée, elle apporte son expertise terrain pour des solutions adaptées aux besoins réels.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face',
      social: { linkedin: 'https://linkedin.com/in/marie-kimbembe', twitter: 'https://twitter.com/marie_kimbembe' },
      status: TeamStatus.ACTIVE,
      order: 3,
    },
    {
      name: 'David Nzouzi',
      role: 'Lead Developer',
      bio: 'Expert React Native et Rust. Il dirige l\'équipe de développement de Zenith.',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
      social: { linkedin: 'https://linkedin.com/in/david-nzouzi', github: 'https://github.com/davidnzouzi' },
      status: TeamStatus.ACTIVE,
      order: 4,
    },
    {
      name: 'Céline Mboukou',
      role: 'Responsable Marketing & Communication',
      bio: 'Stratège en communication digitale, elle porte la voix de Surya auprès des établissements.',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=face',
      social: { linkedin: 'https://linkedin.com/in/celine-mboukou', twitter: 'https://twitter.com/celine_mboukou' },
      status: TeamStatus.ACTIVE,
      order: 5,
    },
    {
      name: 'Jean-Pierre Ondongo',
      role: 'Lead Backend Developer',
      bio: 'Spécialiste Rust et PostgreSQL. Il assure la robustesse de l\'infrastructure Surya.',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
      social: { linkedin: 'https://linkedin.com/in/jean-pierre-ondongo', github: 'https://github.com/jpondongo' },
      status: TeamStatus.ACTIVE,
      order: 6,
    },
    {
      name: 'Sarah Bissila',
      role: 'UX/UI Designer',
      bio: 'Designer passionnée par l\'accessibilité et les interfaces intuitives.',
      image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop&crop=face',
      social: { linkedin: 'https://linkedin.com/in/sarah-bissila', twitter: 'https://twitter.com/sarah_bissila' },
      status: TeamStatus.ACTIVE,
      order: 7,
    },
    {
      name: 'Olivier Makaya',
      role: 'DevOps & Sécurité',
      bio: 'Expert en sécurité et déploiement. Il veille à la protection des données sensibles.',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&crop=face',
      social: { linkedin: 'https://linkedin.com/in/olivier-makaya', github: 'https://github.com/omakaya' },
      status: TeamStatus.ACTIVE,
      order: 8,
    },
  ];

  for (const member of teamMembers) {
    await prisma.teamMember.upsert({
      where: { id: crypto.randomUUID() },
      update: {},
      create: member,
    });
  }
  console.log('✅ Membres de l\'équipe créés');

  // ─── ÉVÉNEMENTS ────────────────────────────────────────────────────

  const events = [
    {
      title: 'Lancement officiel de Surya 2026',
      description: 'Présentation de la nouvelle version de Surya avec des fonctionnalités révolutionnaires pour la gestion scolaire.',
      date: '2026-08-15',
      time: '10:00',
      location: 'Brazzaville, Congo - Centre de Conférences',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=500&fit=crop',
      category: Category.LAUNCH,
      status: EventStatus.UPCOMING,
      participants: 250,
      featured: true,
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      highlights: [
        'Démonstration en direct des nouvelles fonctionnalités',
        'Annonce des prochains développements',
        'Séance de questions-réponses avec l\'équipe',
      ],
      agenda: [
        { time: '09:30', title: 'Accueil des participants', speaker: 'Équipe Surya' },
        { time: '10:00', title: 'Présentation de Surya 2026', speaker: 'Bassaut Chris' },
        { time: '11:00', title: 'Démonstration live', speaker: 'Ngapi Claude Baptiste' },
        { time: '12:00', title: 'Questions-réponses', speaker: 'Toute l\'équipe' },
      ],
      userId: admin.id,
    },
    {
      title: 'Webinaire : La digitalisation des écoles congolaises',
      description: 'Découvrez comment Surya transforme la gestion des établissements scolaires au Congo.',
      date: '2026-09-05',
      time: '14:30',
      location: 'En ligne (Zoom)',
      image: 'https://images.unsplash.com/photo-1598550874175-4d0ef436c909?w=800&h=500&fit=crop',
      category: Category.WEBINAR,
      status: EventStatus.UPCOMING,
      participants: 120,
      featured: false,
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      highlights: [
        'Retour d\'expérience des écoles pilotes',
        'Présentation des résultats obtenus',
        'Questions-réponses avec les participants',
      ],
      agenda: [
        { time: '14:30', title: 'Introduction', speaker: 'Marie Kimbembé' },
        { time: '14:45', title: 'Présentation des résultats', speaker: 'Bassaut Chris' },
        { time: '15:30', title: 'Témoignages des écoles', speaker: 'Écoles pilotes' },
        { time: '16:15', title: 'Questions-réponses', speaker: 'Toute l\'équipe' },
      ],
      userId: admin.id,
    },
    {
      title: 'Atelier pratique : Maîtrisez Surya en 1 jour',
      description: 'Formation intensive pour les administrateurs et enseignants.',
      date: '2026-10-10',
      time: '09:00',
      location: 'Pointe-Noire, Congo',
      image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&h=500&fit=crop',
      category: Category.WORKSHOP,
      status: EventStatus.UPCOMING,
      participants: 80,
      featured: false,
      userId: admin.id,
    },
    {
      title: 'Surya Summit 2026',
      description: 'Le plus grand rassemblement des acteurs de l\'éducation numérique en Afrique centrale.',
      date: '2026-11-20',
      time: '08:00',
      location: 'Kinshasa, RDC',
      image: 'https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&h=500&fit=crop',
      category: Category.CONFERENCE,
      status: EventStatus.UPCOMING,
      participants: 500,
      featured: true,
      userId: admin.id,
    },
    {
      title: 'Surya Tech Meetup #1',
      description: 'Premier meetup de la communauté Surya.',
      date: '2026-05-20',
      time: '18:00',
      location: 'Brazzaville - Espace Coworking',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=500&fit=crop',
      category: Category.COMMUNITY,
      status: EventStatus.PAST,
      participants: 45,
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      userId: admin.id,
    },
    {
      title: 'Webinaire : Surya pour les établissements primaires',
      description: 'Présentation des fonctionnalités adaptées aux écoles primaires et maternelles.',
      date: '2026-04-15',
      time: '15:00',
      location: 'En ligne',
      image: 'https://images.unsplash.com/photo-1598550874175-4d0ef436c909?w=800&h=500&fit=crop',
      category: Category.WEBINAR,
      status: EventStatus.PAST,
      participants: 85,
      userId: admin.id,
    },
    {
      title: 'Surya Demo Day - Brazzaville',
      description: 'Journée de démonstration gratuite pour les établissements de Brazzaville.',
      date: '2026-03-10',
      time: '09:30',
      location: 'Brazzaville, Congo',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=500&fit=crop',
      category: Category.WORKSHOP,
      status: EventStatus.PAST,
      participants: 120,
      userId: admin.id,
    },
    {
      title: 'Lancement Zenith - Application mobile',
      description: 'Présentation officielle de l\'application mobile Zenith.',
      date: '2026-02-01',
      time: '11:00',
      location: 'En ligne & Pointe-Noire',
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=500&fit=crop',
      category: Category.LAUNCH,
      status: EventStatus.PAST,
      participants: 200,
      featured: true,
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      userId: admin.id,
    },
  ];

  for (const event of events) {
    await prisma.event.upsert({
      where: { id: crypto.randomUUID() },
      update: {},
      create: event,
    });
  }
  console.log('✅ Événements créés');

  // ─── PLANS TARIFAIRES ──────────────────────────────────────────────

  const pricingPlans = [
    {
      name: 'Basic',
      badge: 'Démarrage',
      description: 'L\'essentiel pour gérer votre établissement',
      priceMonthly: 29900,
      priceQuarterly: 79900,
      priceAnnual: 299000,
      features: [
        { name: 'Gestion des classes et niveaux', included: true },
        { name: 'Emplois du temps (jusqu\'à 500 élèves)', included: true },
        { name: 'Gestion des notes et bulletins', included: true },
        { name: 'Suivi des présences', included: true },
        { name: 'Gestion des enseignants', included: true },
        { name: 'Application Zenith (Parents & Élèves)', included: true },
        { name: 'Jusqu\'à 500 élèves', included: true },
        { name: 'Support par email', included: true },
        { name: 'Paiements Mobile Money', included: true },
        { name: 'Gestion multi-campus', included: false },
        { name: 'Comptabilité SYSCOHADA', included: false },
        { name: 'Support prioritaire 24/7', included: false },
      ],
      isPopular: false,
      isGold: false,
    },
    {
      name: 'Premium',
      badge: 'Populaire',
      description: 'La solution complète pour les établissements en croissance',
      priceMonthly: 59900,
      priceQuarterly: 159000,
      priceAnnual: 599000,
      features: [
        { name: 'Gestion des classes et niveaux', included: true },
        { name: 'Emplois du temps (jusqu\'à 2000 élèves)', included: true },
        { name: 'Gestion des notes et bulletins', included: true },
        { name: 'Suivi des présences', included: true },
        { name: 'Gestion des enseignants', included: true },
        { name: 'Application Zenith (Parents & Élèves)', included: true },
        { name: 'Jusqu\'à 2000 élèves', included: true },
        { name: 'Support prioritaire 24/7', included: true },
        { name: 'Paiements Mobile Money', included: true },
        { name: 'Gestion multi-campus', included: true },
        { name: 'Comptabilité SYSCOHADA', included: true },
        { name: 'Module RH & Paie complet', included: false },
      ],
      isPopular: true,
      isGold: false,
    },
    {
      name: 'Gold',
      badge: 'Premium',
      description: 'La puissance totale pour les grands établissements',
      priceMonthly: 119000,
      priceQuarterly: 329000,
      priceAnnual: 1199000,
      features: [
        { name: 'Gestion des classes et niveaux', included: true },
        { name: 'Emplois du temps (illimité)', included: true },
        { name: 'Gestion des notes et bulletins', included: true },
        { name: 'Suivi des présences', included: true },
        { name: 'Gestion des enseignants', included: true },
        { name: 'Application Zenith (Parents & Élèves)', included: true },
        { name: 'Élèves illimités', included: true },
        { name: 'Support prioritaire 24/7', included: true },
        { name: 'Paiements Mobile Money', included: true },
        { name: 'Gestion multi-campus', included: true },
        { name: 'Comptabilité SYSCOHADA', included: true },
        { name: 'Module RH & Paie complet', included: true },
      ],
      isPopular: false,
      isGold: true,
    },
  ];

  for (const plan of pricingPlans) {
    await prisma.pricingPlan.upsert({
      where: { id: crypto.randomUUID() },
      update: {},
      create: plan,
    });
  }
  console.log('✅ Plans tarifaires créés');

  // ─── COMMENTAIRES ───────────────────────────────────────────────────

  const comments = [
    {
      author: 'Marie Dubois',
      email: 'marie@ecole.cg',
      content: 'La plateforme a transformé notre façon de gérer l\'établissement. L\'interface est intuitive et le gain de temps considérable !',
      rating: 9,
      status: CommentStatus.APPROVED,
    },
    {
      author: 'Pierre Martin',
      email: 'pierre@parent.cg',
      content: 'L\'application mobile est exceptionnelle. Je peux suivre la scolarité de mes enfants en temps réel.',
      rating: 10,
      status: CommentStatus.APPROVED,
    },
    {
      author: 'Sophie Lambert',
      email: 'sophie@ecole.cg',
      content: 'La gestion des emplois du temps et des notes est tellement simplifiée.',
      rating: 8,
      status: CommentStatus.APPROVED,
    },
    {
      author: 'Thomas Leroy',
      email: 'thomas@lycee.cg',
      content: 'La plateforme a considérablement amélioré notre communication interne et avec les parents.',
      rating: 9,
      status: CommentStatus.PENDING,
    },
    {
      author: 'Jean Kouka',
      email: 'jean@ecole.cg',
      content: 'Surya nous a permis de digitaliser toute notre administration en un temps record.',
      rating: 10,
      status: CommentStatus.APPROVED,
    },
  ];

  for (const comment of comments) {
    await prisma.comment.upsert({
      where: { id: crypto.randomUUID() },
      update: {},
      create: comment,
    });
  }
  console.log('✅ Commentaires créés');

  // ─── GALERIE ─────────────────────────────────────────────────────────

  console.log('🖼️  Création des éléments de la galerie...');

  const galleryItems = [
    {
      title: 'École numérique',
      description: 'Des élèves utilisant Surya en classe',
      url: 'https://images.pexels.com/photos/28593054/pexels-photo-28593054.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.HOMEPAGE_CAROUSEL,
      order: 1,
      createdBy: admin.id,
    },
    {
      title: 'Équipe en action',
      description: 'L\'équipe Surya au travail',
      url: 'https://images.pexels.com/photos/3727472/pexels-photo-3727472.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.HOMEPAGE_CAROUSEL,
      order: 2,
      createdBy: admin.id,
    },
    {
      title: 'Salle de classe moderne',
      description: 'L\'éducation du futur avec Surya',
      url: 'https://images.pexels.com/photos/6406691/pexels-photo-6406691.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.HOMEPAGE_CAROUSEL,
      order: 3,
      createdBy: admin.id,
    },
    {
      title: 'Élèves connectés',
      description: 'Les élèves utilisent Zenith',
      url: 'https://images.pexels.com/photos/5380618/pexels-photo-5380618.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.HOMEPAGE_CAROUSEL,
      order: 4,
      createdBy: admin.id,
    },
    {
      title: 'Innovation éducative',
      description: 'Surya au service de l\'éducation',
      url: 'https://images.pexels.com/photos/28593051/pexels-photo-28593051.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.HOMEPAGE_CAROUSEL,
      order: 5,
      createdBy: admin.id,
    },
    {
      title: 'Équipe Surya au complet',
      description: 'Tous les talents réunis pour révolutionner l\'éducation',
      url: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.ABOUT_TEAM,
      order: 1,
      createdBy: admin.id,
    },
    {
      title: 'Bureau de l\'équipe',
      description: 'L\'équipe en pleine réflexion',
      url: 'https://images.pexels.com/photos/3184321/pexels-photo-3184321.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.ABOUT_TEAM,
      order: 2,
      createdBy: admin.id,
    },
    {
      title: 'Présentation de Surya 2026',
      description: 'Découvrez toutes les nouveautés de Surya',
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=450&fit=crop',
      type: GalleryItemType.VIDEO,
      section: GallerySection.ABOUT_VIDEO,
      order: 1,
      metadata: { views: 12500, duration: '3:45' },
      createdBy: admin.id,
    },
    {
      title: 'Équipe éducative',
      description: 'Des professionnels au service de l\'éducation',
      url: 'https://images.pexels.com/photos/5212345/pexels-photo-5212345.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.PRICING_IMAGES,
      order: 1,
      createdBy: admin.id,
    },
    {
      title: 'Environnement numérique',
      description: 'L\'éducation moderne avec Surya',
      url: 'https://images.pexels.com/photos/5212347/pexels-photo-5212347.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.PRICING_IMAGES,
      order: 2,
      createdBy: admin.id,
    },
    {
      title: 'Lancement Surya 2026',
      description: 'Revivez le lancement officiel de Surya 2026',
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=450&fit=crop',
      type: GalleryItemType.VIDEO,
      section: GallerySection.EVENTS_VIDEOS,
      order: 1,
      metadata: { views: 2500 },
      createdBy: admin.id,
    },
    {
      title: 'Zenith : L\'école dans la poche',
      description: 'Tout savoir sur l\'application mobile Zenith',
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=450&fit=crop',
      type: GalleryItemType.VIDEO,
      section: GallerySection.EVENTS_VIDEOS,
      order: 2,
      metadata: { views: 1800 },
      createdBy: admin.id,
    },
    {
      title: 'Témoignages d\'utilisateurs',
      description: 'Ce que les écoles pensent de Surya',
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&h=450&fit=crop',
      type: GalleryItemType.VIDEO,
      section: GallerySection.EVENTS_VIDEOS,
      order: 3,
      metadata: { views: 3200 },
      createdBy: admin.id,
    },
    {
      title: 'Surya Summit 2026 - Highlights',
      description: 'Les moments forts du Surya Summit 2026',
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&h=450&fit=crop',
      type: GalleryItemType.VIDEO,
      section: GallerySection.EVENTS_VIDEOS,
      order: 4,
      metadata: { views: 4100 },
      createdBy: admin.id,
    },
    {
      title: 'Pointe-Noire, Congo',
      description: 'Notre siège social à Pointe-Noire',
      url: 'https://images.pexels.com/photos/2606896/pexels-photo-2606896.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: GalleryItemType.IMAGE,
      section: GallerySection.CONTACT_MAP,
      order: 1,
      createdBy: admin.id,
    },
  ];

  for (const item of galleryItems) {
    await prisma.galleryItem.upsert({
      where: { id: crypto.randomUUID() },
      update: {},
      create: item,
    });
  }
  console.log('✅ Galerie créée avec succès !');

  // ─── ACTUALITÉS (NEWS) ─────────────────────────────────────────────

  console.log('📰 Création des actualités...');

  const newsItems = [
    {
      title: 'Surya dépasse les 100 établissements clients',
      content: 'Un cap historique pour Surya qui équipe désormais plus de 100 établissements à travers le Congo et la région. Cette croissance témoigne de la confiance que les écoles placent en notre solution pour digitaliser leur gestion.',
      image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&h=500&fit=crop',
      videoUrl: null,
      type: NewsType.ARTICLE,
      publishedAt: new Date('2026-07-10T08:00:00Z'),
      userId: admin.id,
    },
    {
      title: 'Zenith disponible sur Android et iOS',
      content: 'L\'application mobile Zenith est désormais disponible en téléchargement sur les deux principales plateformes mobiles. Parents, élèves et professeurs peuvent dès maintenant suivre la scolarité en temps réel.',
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=500&fit=crop',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      type: NewsType.ANNOUNCEMENT,
      publishedAt: new Date('2026-06-25T10:00:00Z'),
      userId: admin.id,
    },
    {
      title: 'Partenariat avec le Ministère de l\'Éducation',
      content: 'Surya signe un partenariat stratégique avec le Ministère de l\'Éducation pour la digitalisation des écoles publiques. Ce projet ambitieux touchera plus de 50 établissements dans un premier temps.',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=500&fit=crop',
      videoUrl: null,
      type: NewsType.EVENT,
      publishedAt: new Date('2026-06-10T14:30:00Z'),
      userId: admin.id,
    },
    {
      title: 'Surya Summit 2026 - Les inscriptions sont ouvertes',
      content: 'Les inscriptions pour le Surya Summit 2026 sont désormais ouvertes. Rejoignez-nous à Kinshasa pour trois jours de conférences, d\'ateliers et de networking autour de l\'éducation numérique.',
      image: 'https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&h=500&fit=crop',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      type: NewsType.EVENT,
      publishedAt: new Date('2026-07-01T09:00:00Z'),
      userId: admin.id,
    },
    {
      title: 'Surya récompensé pour son innovation',
      content: 'Surya a reçu le prix de l\'innovation technologique au Salon de l\'Éducation de Brazzaville. Cette distinction récompense notre engagement pour une éducation moderne et accessible.',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=500&fit=crop',
      videoUrl: null,
      type: NewsType.ARTICLE,
      publishedAt: new Date('2026-05-15T11:00:00Z'),
      userId: admin.id,
    },
    {
      title: 'Nouveau module de comptabilité SYSCOHADA',
      content: 'Surya intègre désormais le module de comptabilité SYSCOHADA pour répondre aux exigences des établissements congolais. Une avancée majeure pour une gestion financière conforme.',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=500&fit=crop',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      type: NewsType.ANNOUNCEMENT,
      publishedAt: new Date('2026-05-20T08:00:00Z'),
      userId: admin.id,
    },
  ];

  for (const news of newsItems) {
    await prisma.news.upsert({
      where: { id: crypto.randomUUID() },
      update: {},
      create: news,
    });
  }
  console.log('✅ Actualités créées');

  // ─── SOLUTIONS ────────────────────────────────────────────────────────

  console.log('🚀 Création des solutions...');

  const solutions = [
    {
      name: 'Surya',
      tagline: 'Gestion scolaire nouvelle génération',
      description: 'La solution desktop complète pour l\'administration de votre établissement. Gérez élèves, enseignants, finances, emplois du temps et bien plus encore. Surya est conçu pour répondre aux besoins spécifiques des établissements africains.',
      logo: '/Surya.png',
      demoVideo: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      type: SolutionType.DESKTOP,
      status: SolutionStatus.AVAILABLE,
      availabilityDate: new Date('2024-01-01'),
      features: [
        'Gestion multi-campus',
        'Emplois du temps optimisés',
        'Comptabilité SYSCOHADA',
        'Paiements Mobile Money',
        '100% fonctionnel hors-ligne',
        'Sécurité AES-256-GCM',
        'Multi-langues (5 langues)',
        'De 100 à 10 000 élèves'
      ],
      screenshots: [
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&h=400&fit=crop',
      ],
      gradientFrom: '#2563EB',
      gradientTo: '#7C3AED',
      iconGradientFrom: '#2563EB',
      iconGradientTo: '#7C3AED',
      badge: 'Populaire',
      isFeatured: true,
      order: 0,
      createdBy: admin.id,
      updatedBy: admin.id,
    },
    {
      name: 'Zenith',
      tagline: 'L\'école dans la poche',
      description: 'L\'application mobile qui connecte parents, élèves et professeurs à l\'écosystème Surya. Suivez la scolarité en temps réel, où que vous soyez. Disponible sur Android et iOS.',
      logo: '/Zenith.png',
      demoVideo: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      type: SolutionType.MOBILE,
      status: SolutionStatus.COMING_SOON,
      availabilityDate: new Date('2025-09-01'),
      features: [
        'Présences en temps réel',
        'Notes et bulletins',
        'Paiement Mobile Money',
        'Emploi du temps personnalisé',
        'Messagerie intégrée',
        'Suivi du bus scolaire',
        'Réclamations en ligne',
        'Élections du BDE'
      ],
      screenshots: [
        'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop',
      ],
      gradientFrom: '#7C3AED',
      gradientTo: '#F5A623',
      iconGradientFrom: '#7C3AED',
      iconGradientTo: '#F5A623',
      badge: 'À venir',
      isFeatured: true,
      order: 1,
      createdBy: admin.id,
      updatedBy: admin.id,
    },
    {
      name: 'Surya Cloud',
      tagline: 'L\'éducation sans frontières',
      description: 'La plateforme cloud qui permet aux établissements de gérer leurs données en toute sécurité. Synchronisation automatique, sauvegarde en temps réel et accessibilité depuis n\'importe où.',
      logo: '/Surya-Cloud.png',
      demoVideo: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      type: SolutionType.WEB,
      status: SolutionStatus.BETA,
      availabilityDate: null,
      features: [
        'Synchronisation automatique',
        'Sauvegarde en temps réel',
        'Accès depuis n\'importe où',
        'Sécurité des données',
        'Scalabilité infinie',
        'API ouverte',
      ],
      screenshots: [
        'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=400&fit=crop',
      ],
      gradientFrom: '#0EA5E9',
      gradientTo: '#2563EB',
      iconGradientFrom: '#0EA5E9',
      iconGradientTo: '#2563EB',
      badge: 'Beta',
      isFeatured: false,
      order: 2,
      createdBy: admin.id,
      updatedBy: admin.id,
    },
  ];

  for (const solution of solutions) {
    await prisma.solution.upsert({
      where: { id: crypto.randomUUID() },
      update: {},
      create: solution,
    });
  }
  console.log('✅ Solutions créées');

  // ─── PARAMÈTRES DE CONTACT ──────────────────────────────────────────

  console.log('📞 Création des paramètres de contact...');

  const contactSettings = {
    phones: ['+242 06 123 4567', '+242 06 987 6543'],
    emails: ['contact@surya.cg', 'support@surya.cg'],
    socialNetworks: [
      {
        id: '1',
        name: 'LinkedIn',
        icon: 'FiLinkedin',
        url: 'https://linkedin.com/company/surya',
        color: '#0A66C2',
        active: true,
      },
      {
        id: '2',
        name: 'X',
        icon: 'FiTwitter',
        url: 'https://x.com/surya_education',
        color: '#000000',
        active: true,
      },
      {
        id: '3',
        name: 'YouTube',
        icon: 'FiYoutube',
        url: 'https://youtube.com/@surya_education',
        color: '#FF0000',
        active: true,
      },
      {
        id: '4',
        name: 'Instagram',
        icon: 'FiInstagram',
        url: 'https://instagram.com/surya_education',
        color: '#E4405F',
        active: true,
      },
      {
        id: '5',
        name: 'Facebook',
        icon: 'FiFacebook',
        url: 'https://facebook.com/surya_education',
        color: '#1877F2',
        active: true,
      },
    ],
    address: 'Pointe-Noire, République du Congo',
    hours: 'Lun - Ven : 8h00 - 18h00',
    hoursWeekend: 'Sam : 9h00 - 13h00',
    updatedBy: admin.id,
    updatedAt: new Date(),
  };

  await prisma.contactSettings.upsert({
    where: { id: 'contact-settings' },
    update: contactSettings,
    create: {
      id: 'contact-settings',
      ...contactSettings,
    },
  });

  console.log('✅ Paramètres de contact créés');

  console.log('\n🎉 Seed terminé avec succès !');
  console.log('📝 Identifiants:');
  console.log('   👑 Bassaut Chris (CEO): chris.bassauth@surya.cg / Surya2026!');
  console.log('   🛡️ Ngapi Claude Baptiste (CTO): ngapi.claude@surya.cg / Surya2026!');
  console.log('   🔑 Admin: admin@surya.cg / admin123');
  console.log('\n📊 Résumé:');
  console.log(`   👥 Membres équipe: ${teamMembers.length}`);
  console.log(`   📅 Événements: ${events.length}`);
  console.log(`   💰 Plans tarifaires: ${pricingPlans.length}`);
  console.log(`   💬 Commentaires: ${comments.length}`);
  console.log(`   🖼️  Galerie: ${galleryItems.length} éléments`);
  console.log(`   📰 Actualités: ${newsItems.length}`);
  console.log(`   🚀 Solutions: ${solutions.length}`);
  console.log('   📞 Paramètres de contact: ✅');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });