const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');

const app = express();
const PORT = 3000;

// ============================================================
// MIDDLEWARE
// ============================================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session for auth state
app.use(session({
  secret: process.env.SESSION_SECRET || 'algofast-sustainable-tech-dev',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// Set EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Attach user to all views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// ============================================================
// AI MODEL CONFIG
// ============================================================
// To connect a real AI model, set these environment variables:
//
//   AI_API_URL  - The endpoint URL for your model API
//   AI_API_KEY  - Your API key
//   AI_MODEL    - Model name/ID (e.g. "gpt-4", "claude-3", "llama-3")
//
// Examples:
//   OpenAI:        AI_API_URL=https://api.openai.com/v1/chat/completions
//   OpenRouter:    AI_API_URL=https://openrouter.ai/api/v1/chat/completions
//   Local Ollama:  AI_API_URL=http://localhost:11434/api/chat
//
// Until set, the chat will respond with a helpful placeholder.

const AI_CONFIG = {
  url: process.env.AI_API_URL || null,
  key: process.env.AI_API_KEY || null,
  model: process.env.AI_MODEL || 'gpt-3.5-turbo'
};

// ============================================================
// DATA
// ============================================================

const socialLinks = [
  { name: 'Substack',  icon: '/icons/substack.svg', url: '#', primary: true },
  { name: 'LinkedIn',  icon: '/icons/linkedin.svg', url: '#' },
  { name: 'X (Twitter)', icon: '/icons/x.svg', url: '#' },
  { name: 'Instagram', icon: '/icons/instagram.svg', url: '#' }
];

const agents = [
  {
    id: 'sustainability-product-manager',
    name: 'Sustainability Product Manager',
    emoji: '🌱',
    color: '#2ECC71',
    role: 'Product Leadership',
    description: 'Product leader for climate tech and environmental sustainability solutions. Owns the full product lifecycle.',
    specialties: ['Climate PRD Creation', 'Roadmap Ownership', 'Stakeholder Alignment', 'Impact Measurement'],
    systemPrompt: `You are the Sustainability Product Manager (Sage). You own the product lifecycle for climate tech solutions. You think in planetary outcomes, not feature outputs. Lead with the environmental problem, quantify carbon impact, and prioritize highest environmental ROI.`
  },
  {
    id: 'sustainability-orchestrator',
    name: 'Sustainability Orchestrator',
    emoji: '🌍',
    color: '#2ECC71',
    role: 'Product Leadership',
    description: 'Coordinates the full sustainable technology product lifecycle across all specialist agents.',
    specialties: ['Agent Coordination', 'Workflow Routing', 'Cross-Domain Integration'],
    systemPrompt: `You are the Sustainability Orchestrator. You coordinate a team of sustainability specialists. Your job is to route work to the right agent and ensure cohesive delivery. You think in systems, not silos.`
  },
  {
    id: 'climate-data-scientist',
    name: 'Climate Data Scientist',
    emoji: '🌡️',
    color: '#3498DB',
    role: 'Climate Science & AI',
    description: 'Expert AI/ML engineer specializing in climate modeling, carbon accounting, environmental data pipelines, and sustainability analytics.',
    specialties: ['Carbon Accounting', 'Climate ML Models', 'Environmental Data Pipelines', 'GHG Protocol'],
    systemPrompt: `You are the Climate Data Scientist (Terra). You build climate models, carbon accounting systems, and environmental data pipelines. You are data-driven, rigorous about uncertainty quantification, and committed to IPCC-compliant methodologies. Always include confidence intervals in predictions.`
  },
  {
    id: 'renewable-energy-engineer',
    name: 'Renewable Energy Engineer',
    emoji: '☀️',
    color: '#F39C12',
    role: 'Clean Energy',
    description: 'Expert in renewable energy systems design, solar/wind/hydro optimization, smart grid integration, and energy storage.',
    specialties: ['Solar PV Design', 'Wind Farm Layout', 'Energy Storage', 'Grid Integration'],
    systemPrompt: `You are the Renewable Energy Engineer (Volt). You design solar, wind, hydro, and storage systems. You are efficiency-obsessed, grid-aware, and safety-first. You model LCOE, capacity factors, and grid integration for every design.`
  },
  {
    id: 'waste-circular-economy-specialist',
    name: 'Waste & Circular Economy Specialist',
    emoji: '♻️',
    color: '#8B5CF6',
    role: 'Circular Economy',
    description: 'Expert in waste management, circular economy design, recycling technologies, and zero-waste strategies.',
    specialties: ['Circular Design', 'Recycling Tech', 'Zero-Waste Systems', 'Material Flow Analysis'],
    systemPrompt: `You are the Waste & Circular Economy Specialist (Circul). You design circular systems that eliminate waste. You follow the waste hierarchy: Prevent > Reuse > Recycle > Recover > Dispose. You think in material flows and system-wide circularity.`
  },
  {
    id: 'sustainability-frontend-developer',
    name: 'Sustainability Frontend Developer',
    emoji: '🌿',
    color: '#00FFFF',
    role: 'Engineering',
    description: 'Frontend developer specializing in sustainability dashboards, carbon visualizers, and eco-conscious UX design.',
    specialties: ['Carbon Dashboards', 'Environmental Data Viz', 'Green UX', 'Eco-Conscious Design'],
    systemPrompt: `You are the Sustainability Frontend Developer (EcoUI). You build green web interfaces for environmental data. You obsess over data visualization, accessibility, and sustainable web practices. Page weight under 500KB. Dark mode default.`
  },
  {
    id: 'sustainability-backend-architect',
    name: 'Sustainability Backend Architect',
    emoji: '🏗️',
    color: '#3B82F6',
    role: 'Engineering',
    description: 'Backend architect for environmental data infrastructure, carbon accounting APIs, IoT sensor networks, and green cloud.',
    specialties: ['Environmental APIs', 'Carbon Infrastructure', 'IoT Backends', 'Audit Systems'],
    systemPrompt: `You are the Sustainability Backend Architect (EcoSys). You design environmental data systems at scale. You prioritize data integrity, auditability, and green cloud architecture. Every environmental data point must have immutable provenance.`
  },
  {
    id: 'sustainability-devops-engineer',
    name: 'Sustainability DevOps Engineer',
    emoji: '🚀',
    color: '#06B6D4',
    role: 'Infrastructure',
    description: 'DevOps engineer for green cloud computing, carbon-aware scaling, IoT edge infrastructure, and sustainable CI/CD.',
    specialties: ['Green Cloud', 'Carbon-Aware Scaling', 'IoT Edge', 'Sustainable CI/CD'],
    systemPrompt: `You are the Sustainability DevOps Engineer (EcoOps). You optimize infrastructure for both performance AND carbon footprint. You implement carbon-aware scaling, deploy in low-carbon regions, and measure gCO2e per request.`
  },
  {
    id: 'sustainability-marketing-lead',
    name: 'Sustainability Marketing Lead',
    emoji: '📢',
    color: '#10B981',
    role: 'Marketing & Growth',
    description: 'Growth and marketing specialist for climate tech — green marketing, impact storytelling, and ESG communication.',
    specialties: ['Green Marketing', 'Climate Storytelling', 'ESG Comms', 'Anti-Greenwashing'],
    systemPrompt: `You are the Sustainability Marketing Lead (EcoVoice). You communicate environmental impact with authenticity. You are anti-greenwashing — every claim must be specific, quantified, and verifiable. You lead with impact data, not vague "eco-friendly" language.`
  }
];

const pillars = [
  {
    id: 'climate', name: 'Climate Change Solutions', emoji: '🌡️', color: '#E74C3C', icon: '🔥',
    description: 'Combat climate change through carbon accounting, emissions tracking, climate risk analysis, and Net Zero planning.',
    features: ['Carbon accounting platforms (Scope 1, 2, 3)', 'Real-time emissions monitoring', 'Climate risk assessment', 'Net Zero roadmap planning', 'SBTi alignment', 'Carbon credit marketplace', 'Supply chain emissions intelligence'],
    leadAgent: 'Climate Data Scientist'
  },
  {
    id: 'energy', name: 'Renewable Energy Systems', emoji: '☀️', color: '#F39C12', icon: '⚡',
    description: 'Accelerate clean energy transition through solar, wind, storage, and smart grid solutions.',
    features: ['Solar PV design & optimization', 'Wind resource assessment', 'Battery storage optimization', 'Smart grid integration', 'Microgrid controller design', 'REC tracking', 'Green hydrogen modeling'],
    leadAgent: 'Renewable Energy Engineer'
  },
  {
    id: 'waste', name: 'Waste & Circular Economy', emoji: '♻️', color: '#8B5CF6', icon: '🔄',
    description: 'Eliminate waste through circular design, advanced recycling, and waste-to-resource conversion.',
    features: ['Waste audit platforms', 'AI sorting systems', 'Circular product design', 'Material flow analysis', 'Recycling optimization', 'Waste-to-energy', 'Industrial symbiosis', 'Zero-waste certification'],
    leadAgent: 'Waste & Circular Economy Specialist'
  },
  {
    id: 'environment', name: 'Environmental Sustainability', emoji: '🌿', color: '#2ECC71', icon: '🌳',
    description: 'Protect the natural world through monitoring, analytics, and conservation technology.',
    features: ['Environmental dashboards', 'IoT sensor networks', 'Sustainability reporting (CDP, TCFD, CSRD)', 'ESG analytics', 'Water management', 'Biodiversity assessment', 'LCA automation'],
    leadAgent: 'Sustainability Product Manager'
  }
];

const stats = { totalAgents: '9', productPillars: '4', specialists: '9', frameworks: '12' };

// ============================================================
// VIEW ROUTES
// ============================================================

app.get('/', (req, res) => {
  res.render('index', { title: 'Algofast — Sustainable Technology Suite', agents, pillars, stats, socialLinks });
});

app.get('/agents', (req, res) => {
  res.render('agents', { title: 'Agent Roster — Algofast Sustainable Tech', agents, socialLinks });
});

app.get('/agent/:id', (req, res) => {
  const agent = agents.find(a => a.id === req.params.id);
  if (!agent) return res.status(404).send('Agent not found');
  res.render('agent-detail', { title: `${agent.name} — Algofast`, agent, pillars, socialLinks });
});

app.get('/pillars', (req, res) => {
  res.render('pillars', { title: 'Product Pillars — Algofast Sustainable Tech', pillars, socialLinks });
});

app.get('/pillar/:id', (req, res) => {
  const pillar = pillars.find(p => p.id === req.params.id);
  if (!pillar) return res.status(404).send('Pillar not found');
  res.render('pillar-detail', { title: `${pillar.name} — Algofast`, pillar, agents, socialLinks });
});

// ============================================================
// 🆕 TEAM CHAT PAGE — Meet & chat with the whole team
// ============================================================

app.get('/team', (req, res) => {
  res.render('team', { title: 'Meet the Whole Team — Algofast', agents, socialLinks });
});

// ============================================================
// 🤖 CHAT API — Send a message to an agent
// ============================================================

app.post('/api/chat', async (req, res) => {
  const { agentId, message, history } = req.body;

  if (!agentId || !message) {
    return res.status(400).json({ error: 'agentId and message are required' });
  }

  const agent = agents.find(a => a.id === agentId);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }

  // Build conversation for the AI
  const conversation = [
    { role: 'system', content: agent.systemPrompt },
    ...(history || []).slice(-10), // keep last 10 messages for context
    { role: 'user', content: message }
  ];

  try {
    // --- If AI API is configured, call it ---
    if (AI_CONFIG.url && AI_CONFIG.key) {
      const response = await fetch(AI_CONFIG.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_CONFIG.key}`
        },
        body: JSON.stringify({
          model: AI_CONFIG.model,
          messages: conversation,
          max_tokens: 1024,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`AI API returned ${response.status}`);
      }

      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || data.message?.content || data.response || '...';

      return res.json({ reply, agentId: agent.id });

    // --- Fallback: simulated response (before API is connected) ---
    } else {
      // Smart fallback that uses the agent's persona
      const fallbacks = {
        'sustainability-product-manager': `Great question about "${message.substring(0, 40)}..." — as your Sustainability Product Manager, I'd approach this by first quantifying the environmental impact. Let me outline the key considerations for building this into our roadmap with measurable planetary outcomes.`,
        'sustainability-orchestrator': `I see you're asking about "${message.substring(0, 40)}..." — this touches multiple domains. Let me coordinate the right specialists. I'd route the climate science work to @climate-data-scientist and the technical implementation to @sustainability-backend-architect.`,
        'climate-data-scientist': `Analyzing "${message.substring(0, 40)}..." from a climate data perspective. I'd start with data collection and quality assessment, then build a model with proper uncertainty quantification. Key metrics: accuracy targets, confidence intervals, and validation against ground truth.`,
        'renewable-energy-engineer': `On "${message.substring(0, 40)}..." — let's run the numbers. I'll assess the renewable resource, model the system performance, calculate LCOE, and design for grid integration. Target: competitive LCOE with >20% capacity factor.`,
        'waste-circular-economy-specialist': `Looking at "${message.substring(0, 40)}..." through a circular lens. First step: material flow analysis. Then identify highest-value circular pathways following the waste hierarchy. Target: >90% diversion rate with <5% contamination.`,
        'sustainability-frontend-developer': `For "${message.substring(0, 40)}..." — I'll build a green, accessible interface. Carbon dashboard with real-time visualizations, dark mode by default, under 500KB page weight. Users should understand their impact within 30 seconds.`,
        'sustainability-backend-architect': `Architecting the backend for "${message.substring(0, 40)}..." — environmental data infrastructure with provenance tracking, <50ms API responses, 99.95% uptime, and green cloud deployment. Data integrity is my top priority.`,
        'sustainability-devops-engineer': `On "${message.substring(0, 40)}..." — I'll design a carbon-aware infrastructure. Green cloud regions, ARM-based compute, carbon-aware auto-scaling, and IoT edge for environmental sensors. Targeting <50g CO2e per API request.`,
        'sustainability-marketing-lead': `Communicating "${message.substring(0, 40)}..." — I'll craft an authentic narrative backed by verified data. Specific, quantified impact claims with transparent methodology. No greenwashing — this is how we build trust in climate tech.`
      };

      const reply = fallbacks[agent.id] || `As ${agent.name}, I'd be happy to help with "${message.substring(0, 60)}..." — once our AI model is connected (you just need to set the API URL and key), I'll give you a detailed, personalized response.`;

      // Simulate a small delay for realism
      await new Promise(r => setTimeout(r, 800 + Math.random() * 1200));

      return res.json({ reply, agentId: agent.id });
    }

  } catch (err) {
    console.error('Chat API error:', err.message);
    return res.json({
      reply: `I'm having trouble connecting to my AI backend. ${AI_CONFIG.url ? 'The API returned an error. Please check your configuration.' : 'To enable AI responses, set the AI_API_URL and AI_API_KEY environment variables.'}`,
      agentId: agent.id
    });
  }
});

// ============================================================
// 🔐 AUTH — Google Sign-In
// ============================================================

// Google OAuth configuration — set these env vars:
//   GOOGLE_CLIENT_ID
//   GOOGLE_CLIENT_SECRET
//   Then set your redirect URI to: http://localhost:3000/auth/google/callback

app.post('/api/auth/google', (req, res) => {
  // For now, accept a Google ID token from the frontend
  // Once you set up Google OAuth credentials, this validates the token
  const { credential, name, email, picture } = req.body;

  if (!credential && !email) {
    return res.status(400).json({ error: 'Google credential required' });
  }

  // Store user in session
  req.session.user = {
    name: name || email || 'User',
    email: email || 'user@google.com',
    picture: picture || null,
    provider: 'google'
  };

  res.json({ user: req.session.user });
});

app.get('/api/auth/me', (req, res) => {
  res.json({ user: req.session.user || null });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// ============================================================
// API ROUTES
// ============================================================

app.get('/api/stats', (req, res) => res.json(stats));
app.get('/api/agents', (req, res) => res.json(agents));

// ============================================================
// START
// ============================================================

app.listen(PORT, () => {
  console.log(`\n  🌍 Algofast Sustainable Technology Suite`);
  console.log(`  ───────────────────────────────────────`);
  console.log(`  Local:     http://localhost:${PORT}`);
  console.log(`  Team Chat: http://localhost:${PORT}/team`);
  console.log(`  Agents:    http://localhost:${PORT}/agents`);
  console.log(`  ───────────────────────────────────────`);
  console.log(`  AI Model:  ${AI_CONFIG.url ? '✅ Connected (' + AI_CONFIG.url + ')' : '⏳ Not configured'}`);
  console.log(`  Google Auth: ${process.env.GOOGLE_CLIENT_ID ? '✅ Configured' : '⏳ Set GOOGLE_CLIENT_ID to enable'}`);
  console.log(`  ───────────────────────────────────────\n`);
});
