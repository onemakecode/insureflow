const SERVICES = {
  auth: 'http://localhost:4001',
  crm: 'http://localhost:4002',
  contracts: 'http://localhost:4003',
  claims: 'http://localhost:4004',
  billing: 'http://localhost:4005',
  documents: 'http://localhost:4006',
  payments: 'http://localhost:4007',
  reporting: 'http://localhost:4008',
  ai: 'http://localhost:4009',
};

let cachedToken: string | null = null;

const mockCustomers = [
  {
    id: '1',
    type: 'INDIVIDUAL',
    kycStatus: 'APPROVED',
    score: 1.2,
    contacts: [{ firstName: 'Jean', lastName: 'Dupont', email: 'jean.dupont@gmail.com', phone: '06 12 34 56 78' }],
    addresses: [{ street: '12 Rue de la Paix', city: 'Paris', postalCode: '75002', country: 'France', isPrimary: true }],
    contracts: [{ id: 'c1' }, { id: 'c2' }],
  },
  {
    id: '2',
    type: 'COMPANY',
    kycStatus: 'APPROVED',
    score: 2.5,
    contacts: [{ firstName: 'Marc', lastName: 'Aurele', email: 'contact@acme.com', phone: '01 45 67 89 00' }],
    addresses: [{ street: '45 Avenue des Champs-Elysees', city: 'Lyon', postalCode: '69002', country: 'France', isPrimary: true }],
    contracts: [],
  },
  {
    id: '3',
    type: 'ASSOCIATION',
    kycStatus: 'PENDING',
    score: 0.9,
    contacts: [{ firstName: 'Pierre', lastName: 'Dubois', email: 'contact@sport-belair.fr', phone: '04 91 22 33 44' }],
    addresses: [{ street: '18 Rue du Stade', city: 'Marseille', postalCode: '13008', country: 'France', isPrimary: true }],
    contracts: [],
  },
];

const mockContracts = [
  {
    id: 'c1',
    customerId: '1',
    productId: '1',
    brokerId: 'broker-1',
    policyNumber: 'POL-AUTO-88219',
    status: 'ACTIVE',
    startDate: '2025-01-01T00:00:00.000Z',
    endDate: '2026-01-01T00:00:00.000Z',
    customer: mockCustomers[0],
    product: { id: '1', name: 'AUTO-CONFORT', type: 'AUTO', status: 'ACTIVE' },
    events: [{ id: 'evt-c1', eventType: 'SIGNED', description: 'Contrat emis et signe electroniquement', timestamp: '2025-01-01T10:00:00.000Z' }],
    premiums: [{ netAmount: 500, taxAmount: 50, commissionAmount: 45, grossAmount: 550, dueDate: '2026-06-05T00:00:00.000Z' }],
  },
  {
    id: 'c2',
    customerId: '1',
    productId: '2',
    brokerId: 'broker-1',
    policyNumber: 'POL-MRH-99238',
    status: 'ACTIVE',
    startDate: '2025-06-01T00:00:00.000Z',
    endDate: '2026-06-01T00:00:00.000Z',
    customer: mockCustomers[0],
    product: { id: '2', name: 'HOME-ESSENTIAL', type: 'HABITATION', status: 'ACTIVE' },
    events: [{ id: 'evt-c2', eventType: 'RENEWED', description: 'Renouvellement annuel prepare', timestamp: '2026-05-15T10:00:00.000Z' }],
    premiums: [{ netAmount: 240, taxAmount: 24, commissionAmount: 22, grossAmount: 264, dueDate: '2026-06-05T00:00:00.000Z' }],
  },
];

const mockClaims = [
  {
    id: 's1',
    contractId: 'c1',
    customerId: '1',
    claimNumber: 'S-7721',
    eventDate: '2026-04-12T00:00:00.000Z',
    declarationDate: '2026-04-12T08:30:00.000Z',
    status: 'VALIDATED',
    description: 'Accident parking, portiere enfoncee',
    fraudScore: 0.1,
    customer: mockCustomers[0],
    contract: mockContracts[0],
    reserves: [{ id: 'r1', amount: 850, type: 'DAMAGE', status: 'ACTIVE' }],
    payments: [],
    expertMissions: [],
    documents: [],
    events: [{ id: 'e1', eventType: 'DECLARED', description: 'Sinistre declare depuis le portail assure', timestamp: '2026-04-12T08:30:00.000Z' }],
  },
  {
    id: 's2',
    contractId: 'c2',
    customerId: '1',
    claimNumber: 'S-8910',
    eventDate: '2026-06-02T00:00:00.000Z',
    declarationDate: '2026-06-02T11:15:00.000Z',
    status: 'DECLARED',
    description: 'Degat des eaux, salle de bain',
    fraudScore: 0.2,
    customer: mockCustomers[0],
    contract: mockContracts[1],
    reserves: [],
    payments: [],
    expertMissions: [],
    documents: [],
    events: [{ id: 'e2', eventType: 'QUALIFICATION', description: 'Pieces justificatives attendues', timestamp: '2026-06-02T11:20:00.000Z' }],
  },
];

const STORE_KEY = 'okayo.enterprise.local-store.v1';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function createDefaultStore(): any {
  return {
    customers: clone(mockCustomers),
    products: [
      { id: '1', name: 'AUTO-CONFORT', code: 'AUTO-CONFORT', type: 'AUTO', status: 'ACTIVE', coverages: [{ id: 'cov-1', name: 'Responsabilite civile', code: 'RC', description: 'Dommages causes aux tiers' }], pricingRules: [{ id: 'pr-1', ruleJson: '{}' }], versions: [] },
      { id: '2', name: 'HOME-ESSENTIAL', code: 'HOME-ESSENTIAL', type: 'HABITATION', status: 'ACTIVE', coverages: [{ id: 'cov-2', name: 'Degat des eaux', code: 'DDE', description: 'Fuites et infiltrations' }], pricingRules: [], versions: [] },
      { id: '3', name: 'PET-LOVE', code: 'PET-LOVE', type: 'ANIMAUX', status: 'DRAFT', coverages: [], pricingRules: [], versions: [] },
    ],
    contracts: clone(mockContracts),
    claims: clone(mockClaims),
    invoices: [
      { id: 'inv-1', invoiceNumber: 'INV-2026-05', contractId: 'c1', customerId: '1', amount: 68, status: 'PAID', dueDate: '2026-05-05T00:00:00.000Z', payments: [] },
      { id: 'inv-2', invoiceNumber: 'INV-2026-06', contractId: 'c2', customerId: '1', amount: 68, status: 'ISSUED', dueDate: '2026-06-05T00:00:00.000Z', payments: [] },
    ],
    payments: [],
    documents: [
      { id: 'doc-1', customerId: '1', name: 'Conditions particulieres AUTO-CONFORT.pdf', fileType: 'PDF', status: 'PUBLIE', size: 240000, url: '#', createdAt: '2026-06-01T10:00:00.000Z' },
      { id: 'doc-2', customerId: '1', name: 'Mandat SEPA signe.pdf', fileType: 'PDF', status: 'SIGNE', size: 180000, url: '#', createdAt: '2026-06-03T10:00:00.000Z' },
    ],
    audit: [
      { id: 'aud-1', type: 'INIT', description: 'Initialisation du store local OKAYO', timestamp: new Date().toISOString() },
    ],
  };
}

function loadStore(): any {
  if (typeof window === 'undefined') return createDefaultStore();
  const raw = window.localStorage.getItem(STORE_KEY);
  if (!raw) {
    const initialStore = createDefaultStore();
    window.localStorage.setItem(STORE_KEY, JSON.stringify(initialStore));
    return initialStore;
  }
  try {
    return { ...createDefaultStore(), ...JSON.parse(raw) };
  } catch {
    const initialStore = createDefaultStore();
    window.localStorage.setItem(STORE_KEY, JSON.stringify(initialStore));
    return initialStore;
  }
}

function saveStore(store: any) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }
}

function addAudit(store: any, type: string, description: string) {
  store.audit.unshift({
    id: `aud-${Date.now()}`,
    type,
    description,
    timestamp: new Date().toISOString(),
  });
}

function hydrateContract(store: any, contract: any) {
  return {
    ...contract,
    customer: store.customers.find((customer: any) => customer.id === contract.customerId) || contract.customer,
    product: contract.product || { id: contract.productId, name: 'Produit assurance', type: 'AUTO', status: 'ACTIVE' },
  };
}

function hydrateClaim(store: any, claim: any) {
  const contract = store.contracts.find((item: any) => item.id === claim.contractId);
  return {
    ...claim,
    customer: store.customers.find((customer: any) => customer.id === claim.customerId) || claim.customer,
    contract: contract ? hydrateContract(store, contract) : claim.contract,
    reserves: claim.reserves || [],
    payments: claim.payments || [],
    expertMissions: claim.expertMissions || [],
    documents: claim.documents || [],
    events: claim.events || [],
  };
}

function getMockResponse<T>(service: keyof typeof SERVICES, path: string, options: RequestInit): T | null {
  const method = (options.method || 'GET').toUpperCase();
  const store = loadStore();

  if (service === 'crm') {
    if (path.startsWith('/customers/search')) {
      const query = new URLSearchParams(path.split('?')[1] || '').get('q')?.toLowerCase() || '';
      return store.customers.filter((customer: any) => {
        const contact = customer.contacts[0];
        const address = customer.addresses[0];
        return [customer.id, contact.firstName, contact.lastName, contact.email, address.city].some((value: string) =>
          value.toLowerCase().includes(query)
        );
      }) as T;
    }
    if (path === '/customers' && method === 'GET') return store.customers as T;
    if (path.startsWith('/customers/') && method === 'GET') {
      const id = path.split('/')[2];
      return (store.customers.find((customer: any) => customer.id === id) || null) as T;
    }
    if (path.startsWith('/customers/') && method === 'PATCH') {
      const id = path.split('/')[2];
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const customer = store.customers.find((item: any) => item.id === id);
      if (!customer) return null;
      if (body.kycStatus) customer.kycStatus = body.kycStatus;
      if (body.score !== undefined) customer.score = body.score;
      if (body.name || body.email || body.phone) {
        const [firstName, ...lastNameParts] = String(body.name || `${customer.contacts[0]?.firstName || ''} ${customer.contacts[0]?.lastName || ''}`).trim().split(' ');
        customer.contacts[0] = {
          ...(customer.contacts[0] || {}),
          firstName: firstName || customer.contacts[0]?.firstName || '',
          lastName: lastNameParts.join(' ') || customer.contacts[0]?.lastName || '',
          email: body.email || customer.contacts[0]?.email || '',
          phone: body.phone || customer.contacts[0]?.phone || '',
        };
      }
      if (body.city || body.street || body.postalCode || body.country) {
        customer.addresses[0] = {
          ...(customer.addresses[0] || {}),
          street: body.street || customer.addresses[0]?.street || 'Rue Principale',
          city: body.city || customer.addresses[0]?.city || 'Paris',
          postalCode: body.postalCode || customer.addresses[0]?.postalCode || '75000',
          country: body.country || customer.addresses[0]?.country || 'France',
          isPrimary: true,
        };
      }
      addAudit(store, 'CUSTOMER_UPDATED', `Client ${id} mis a jour`);
      saveStore(store);
      return customer as T;
    }
    if (path === '/customers' && method === 'POST') {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const [firstName, ...lastNameParts] = String(body.name || 'Nouveau Client').trim().split(' ');
      const customer = {
        id: `mock-${Date.now()}`,
        type: body.type || 'INDIVIDUAL',
        kycStatus: 'PENDING',
        score: 1,
        contacts: [{ firstName, lastName: lastNameParts.join(' ') || 'Client', email: body.email || 'client@example.com', phone: body.phone || '06 00 00 00 00' }],
        addresses: [{ street: body.street || 'Rue Principale', city: body.city || 'Paris', postalCode: body.postalCode || '75000', country: body.country || 'France', isPrimary: true }],
        contracts: [],
      };
      store.customers.unshift(customer);
      addAudit(store, 'CUSTOMER_CREATED', `Client ${customer.id} cree`);
      saveStore(store);
      return customer as T;
    }
  }

  if (service === 'contracts') {
    if (path === '/contracts/products' && method === 'GET') return store.products as T;
    if (path === '/contracts/products' && method === 'POST') {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const product = {
        id: `prod-${Date.now()}`,
        name: body.name,
        code: body.code || String(body.name || 'PRODUCT').toUpperCase().replace(/\s+/g, '-'),
        type: body.type || 'AUTO',
        status: body.status || 'DRAFT',
        coverages: body.coverages || [],
        pricingRules: body.pricingRuleJson ? [{ id: `rule-${Date.now()}`, ruleJson: body.pricingRuleJson }] : [],
        versions: [{ id: `pv-${Date.now()}`, versionNumber: '1.0', status: body.status || 'DRAFT' }],
      };
      store.products.unshift(product);
      addAudit(store, 'PRODUCT_CREATED', `Produit ${product.code} cree`);
      saveStore(store);
      return product as T;
    }
    if (path.startsWith('/contracts/products/') && method === 'GET') {
      const id = path.split('/')[3];
      return (store.products.find((product: any) => product.id === id) || null) as T;
    }
    if (path.startsWith('/contracts/products/') && method === 'PATCH') {
      const id = path.split('/')[3];
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const product = store.products.find((item: any) => item.id === id);
      if (!product) return null;
      Object.assign(product, body);
      addAudit(store, 'PRODUCT_UPDATED', `Produit ${product.code} mis a jour`);
      saveStore(store);
      return product as T;
    }
    if (path.includes('/coverages') && method === 'POST') {
      const id = path.split('/')[3];
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const product = store.products.find((item: any) => item.id === id);
      if (!product) return null;
      const coverage = { id: `cov-${Date.now()}`, ...body };
      product.coverages = [coverage, ...(product.coverages || [])];
      addAudit(store, 'COVERAGE_CREATED', `Garantie ${coverage.code} ajoutee a ${product.code}`);
      saveStore(store);
      return coverage as T;
    }
    if (path.includes('/pricing-rules') && method === 'POST') {
      const id = path.split('/')[3];
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const product = store.products.find((item: any) => item.id === id);
      if (!product) return null;
      const rule = { id: `rule-${Date.now()}`, ruleJson: body.ruleJson || '{}' };
      product.pricingRules = [rule, ...(product.pricingRules || [])];
      addAudit(store, 'PRICING_RULE_CREATED', `Regle tarifaire ajoutee a ${product.code}`);
      saveStore(store);
      return rule as T;
    }
    if ((path.includes('/publish') || path.includes('/archive')) && method === 'POST') {
      const id = path.split('/')[3];
      const product = store.products.find((item: any) => item.id === id);
      if (!product) return null;
      product.status = path.includes('/publish') ? 'ACTIVE' : 'ARCHIVED';
      addAudit(store, 'PRODUCT_STATUS', `Produit ${product.code} passe en ${product.status}`);
      saveStore(store);
      return product as T;
    }
    if (path === '/contracts/workflows/catalog' && method === 'GET') {
      return [
        { key: 'contracts/subscription_flow', name: 'Souscription contrat', available: true, stepsCount: 5 },
        { key: 'claims/claims_flow', name: 'Instruction sinistre', available: true, stepsCount: 6 },
        { key: 'billing/collection_flow', name: 'Relance encaissement', available: true, stepsCount: 4 },
      ] as T;
    }
    if ((path.includes('/contracts/workflows/') || path === '/contracts/workflows/run') && method === 'POST') {
      return { trace: ['START', 'VALIDATION', 'END'], currentStepId: 'END', context: options.body ? JSON.parse(String(options.body)) : {} } as T;
    }
    if (path === '/contracts' && method === 'GET') return store.contracts.map((contract: any) => hydrateContract(store, contract)) as T;
    if (path.startsWith('/contracts/') && method === 'GET') {
      const id = path.split('/')[2];
      return hydrateContract(store, store.contracts.find((contract: any) => contract.id === id) || store.contracts[0]) as T;
    }
    if (path === '/contracts/quotes' && method === 'POST') {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      let basePremium = 500;
      if (Number(body.age) < 25) basePremium += 100;
      if (String(body.city || '').toLowerCase() === 'paris') basePremium += 50;
      const monthlyPremium = Number((basePremium / 12).toFixed(2));
      return { basePremium, monthlyPremium, commission: Number((monthlyPremium * 0.1).toFixed(2)), status: 'APPROVED' } as T;
    }
    if (path === '/contracts/emit' && method === 'POST') {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const contract = {
        id: `c-${Date.now()}`,
        customerId: body.customerId,
        productId: body.productId,
        brokerId: body.brokerId || 'broker-1',
        policyNumber: body.policyNumber || `POL-${Date.now().toString().slice(-6)}`,
        status: 'ACTIVE',
        startDate: `${body.startDate || new Date().toISOString().slice(0, 10)}T00:00:00.000Z`,
        endDate: new Date(new Date(body.startDate || Date.now()).setFullYear(new Date(body.startDate || Date.now()).getFullYear() + 1)).toISOString(),
        product: { id: body.productId, name: body.productId === '2' ? 'HOME-ESSENTIAL' : body.productId === '3' ? 'PET-LOVE' : 'AUTO-CONFORT', type: 'AUTO', status: 'ACTIVE' },
        events: [{ id: `evt-${Date.now()}`, eventType: 'SIGNED', description: 'Contrat emis depuis le portail courtier', timestamp: new Date().toISOString() }],
        premiums: [{ netAmount: Number(body.monthlyPremium || 45.9) * 12, taxAmount: 0, commissionAmount: Number(body.monthlyPremium || 45.9) * 1.2, grossAmount: Number(body.monthlyPremium || 45.9) * 12, dueDate: new Date().toISOString() }],
      };
      store.contracts.unshift(contract);
      const customer = store.customers.find((item: any) => item.id === body.customerId);
      if (customer) customer.contracts = [{ id: contract.id }, ...(customer.contracts || [])];
      store.invoices.unshift({ id: `inv-${Date.now()}`, invoiceNumber: `INV-${contract.policyNumber}`, contractId: contract.id, customerId: contract.customerId, amount: Number(body.monthlyPremium || 45.9), status: 'ISSUED', dueDate: new Date().toISOString(), payments: [] });
      addAudit(store, 'CONTRACT_EMITTED', `Contrat ${contract.policyNumber} emis`);
      saveStore(store);
      return hydrateContract(store, contract) as T;
    }
    if (path.includes('/suspend') || path.includes('/terminate')) {
      const id = path.split('/')[2];
      const contract = store.contracts.find((item: any) => item.id === id);
      if (!contract) return null;
      contract.status = path.includes('/suspend') ? 'SUSPENDED' : 'TERMINATED';
      contract.events = [
        { id: `evt-${Date.now()}`, eventType: contract.status, description: `Contrat ${contract.status.toLowerCase()} depuis le backoffice`, timestamp: new Date().toISOString() },
        ...(contract.events || []),
      ];
      addAudit(store, `CONTRACT_${contract.status}`, `Contrat ${contract.policyNumber} passe en ${contract.status}`);
      saveStore(store);
      return hydrateContract(store, contract) as T;
    }
  }

  if (service === 'claims') {
    if (path === '/claims' && method === 'GET') return store.claims.map((claim: any) => hydrateClaim(store, claim)) as T;
    if (path.startsWith('/claims/') && method === 'GET') {
      const id = path.split('/')[2];
      return hydrateClaim(store, store.claims.find((claim: any) => claim.id === id) || store.claims[0]) as T;
    }
    if (path === '/claims' && method === 'POST') {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const claim = {
        id: `s-${Date.now()}`,
        contractId: body.contractId || 'c1',
        customerId: body.customerId || '1',
        claimNumber: body.claimNumber || `S-${Date.now().toString().slice(-4)}`,
        eventDate: `${body.eventDate || new Date().toISOString().slice(0, 10)}T00:00:00.000Z`,
        declarationDate: new Date().toISOString(),
        status: 'DECLARED',
        description: body.description || 'Nouveau sinistre',
        fraudScore: String(body.description || '').toLowerCase().includes('vol') ? 0.55 : 0.12,
        reserves: [],
        payments: [],
        expertMissions: [],
        documents: [],
        events: [{ id: `evt-${Date.now()}`, eventType: 'DECLARED', description: 'Sinistre declare', timestamp: new Date().toISOString() }],
      };
      store.claims.unshift(claim);
      addAudit(store, 'CLAIM_DECLARED', `Sinistre ${claim.claimNumber} declare`);
      saveStore(store);
      return hydrateClaim(store, claim) as T;
    }
    if (path.includes('/reserves') && method === 'POST') {
      const id = path.split('/')[2];
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const claim = store.claims.find((item: any) => item.id === id);
      if (!claim) return null;
      claim.reserves = [{ id: `r-${Date.now()}`, amount: Number(body.amount), type: body.type || 'DAMAGE', status: 'ACTIVE' }, ...(claim.reserves || [])];
      claim.events = [{ id: `evt-${Date.now()}`, eventType: 'RESERVE_ADJUSTED', description: `Reserve ${body.type} de ${body.amount} EUR`, timestamp: new Date().toISOString() }, ...(claim.events || [])];
      addAudit(store, 'CLAIM_RESERVE', `Reserve ajoutee sur ${claim.claimNumber}`);
      saveStore(store);
      return hydrateClaim(store, claim) as T;
    }
    if (path.includes('/payments') && method === 'POST') {
      const id = path.split('/')[2];
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const claim = store.claims.find((item: any) => item.id === id);
      if (!claim) return null;
      claim.status = 'PAID';
      claim.payments = [{ id: `cp-${Date.now()}`, amount: Number(body.amount), payeeId: body.payeeId, status: 'PROCESSED', paymentDate: new Date().toISOString() }, ...(claim.payments || [])];
      claim.events = [{ id: `evt-${Date.now()}`, eventType: 'PAYMENT_ISSUED', description: `Reglement de ${body.amount} EUR emis`, timestamp: new Date().toISOString() }, ...(claim.events || [])];
      addAudit(store, 'CLAIM_PAID', `Reglement emis sur ${claim.claimNumber}`);
      saveStore(store);
      return hydrateClaim(store, claim) as T;
    }
    if (path.includes('/expert') && method === 'POST') {
      const id = path.split('/')[2];
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const claim = store.claims.find((item: any) => item.id === id);
      if (!claim) return null;
      claim.status = 'ASSIGNED';
      claim.expertMissions = [{ id: `em-${Date.now()}`, expertId: body.expertId, scheduledDate: body.scheduledDate, status: 'ASSIGNED' }, ...(claim.expertMissions || [])];
      claim.events = [{ id: `evt-${Date.now()}`, eventType: 'EXPERT_ASSIGNED', description: `Expert ${body.expertId} assigne`, timestamp: new Date().toISOString() }, ...(claim.events || [])];
      addAudit(store, 'EXPERT_ASSIGNED', `Expert assigne sur ${claim.claimNumber}`);
      saveStore(store);
      return hydrateClaim(store, claim) as T;
    }
  }

  if (service === 'billing') {
    if (path === '/billing/invoices' && method === 'GET') return store.invoices as T;
    if (path === '/billing/commissions' && method === 'GET') {
      return store.contracts.map((contract: any) => ({ id: `com-${contract.id}`, contractId: contract.id, brokerId: contract.brokerId, amount: 4.59, rate: 10, status: 'CALCULATED', contract })) as T;
    }
    if (path === '/billing/payments' && method === 'POST') {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const payment = { id: `pay-${Date.now()}`, ...body, status: 'SUCCESS', processedAt: new Date().toISOString() };
      store.payments.unshift(payment);
      const invoice = store.invoices.find((item: any) => item.id === body.invoiceId);
      if (invoice) invoice.status = 'PAID';
      addAudit(store, 'PAYMENT_RECEIVED', `Paiement ${payment.id} recu`);
      saveStore(store);
      return payment as T;
    }
  }

  if (service === 'payments') {
    if (path === '/payments/charge' && method === 'POST') {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const payment = { id: `pay-${Date.now()}`, reference: `ch_${Date.now()}`, ...body, status: 'SUCCESS', processedAt: new Date().toISOString() };
      store.payments.unshift(payment);
      const invoice = store.invoices.find((item: any) => item.id === body.invoiceId);
      if (invoice) invoice.status = 'PAID';
      addAudit(store, 'PAYMENT_CHARGED', `Paiement ${payment.reference} traite`);
      saveStore(store);
      return { success: true, paymentId: payment.id, reference: payment.reference, amount: body.amount, status: 'SUCCESS' } as T;
    }
    if (path === '/payments/sepa/mandate' && method === 'POST') {
      const mandate = { success: true, mandateReference: `RUM-${Date.now()}`, status: 'ACTIVE', registeredAt: new Date().toISOString() };
      addAudit(store, 'SEPA_MANDATE', `Mandat SEPA ${mandate.mandateReference} enregistre`);
      saveStore(store);
      return mandate as T;
    }
  }

  if (service === 'documents') {
    if (path.startsWith('/documents') && method === 'GET') {
      const params = new URLSearchParams(path.split('?')[1] || '');
      const customerId = params.get('customerId');
      const q = params.get('q')?.toLowerCase() || '';
      return store.documents.filter((document: any) => {
        const matchesCustomer = customerId ? document.customerId === customerId : true;
        const matchesQuery = q ? [document.name, document.fileType, document.status].some((value: string) => value?.toLowerCase().includes(q)) : true;
        return matchesCustomer && matchesQuery;
      }) as T;
    }
    if (path === '/documents/upload' && method === 'POST') {
      const document = { id: `doc-${Date.now()}`, customerId: '1', name: 'document-upload.txt', fileType: 'text/plain', status: 'CLASSE', size: 1024, url: '#', createdAt: new Date().toISOString() };
      store.documents.unshift(document);
      addAudit(store, 'DOCUMENT_UPLOADED', `Document ${document.name} ajoute`);
      saveStore(store);
      return { attachment: document, ocrData: { extractedName: 'Jean Dupont', extractedAmount: 68, documentType: 'INVOICE' }, score: 0.92 } as T;
    }
  }

  if (service === 'reporting' && path === '/reporting/kpis') {
    return {
      activeContractsCount: 1248,
      totalPremiums: 458200,
      claimsCount: 37,
      lossRatio: 64.2,
      combinedRatio: 92.5,
      totalClaimReserves: 128400,
      totalCommissions: 38640,
      generatedAt: new Date().toISOString(),
    } as T;
  }

  if (service === 'ai') {
    if (path === '/ai/summarize-claim') {
      return { summary: 'Resume IA: dossier coherent, pieces principales presentes, reserve recommandee a controler avant reglement.' } as T;
    }
    if (path === '/ai/fraud-score') return { score: 0.18, riskLevel: 'LOW' } as T;
  }

  return null;
}

export async function getAuthToken(): Promise<string> {
  if (cachedToken) return cachedToken;
  try {
    const res = await fetch(`${SERVICES.auth}/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'mahery',
        roles: ['UNDERWRITER', 'CUSTOMER', 'AGENT', 'ADMIN']
      })
    });
    if (!res.ok) {
      throw new Error(`Token fetch failed: ${res.statusText}`);
    }
    const data = await res.json();
    cachedToken = data.access_token;
    return cachedToken || '';
  } catch (error) {
    cachedToken = 'offline-enterprise-demo-token';
    console.warn('[OKAYO fallback] Auth service unavailable, using local development token.', error);
    return cachedToken;
  }
}

export async function apiRequest<T = any>(
  service: keyof typeof SERVICES,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();
  const url = `${SERVICES[service]}${path.startsWith('/') ? path : '/' + path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };
  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });
    if (!res.ok) {
      const errorBody = await res.text();
      throw new Error(`API Request failed: ${res.status} ${res.statusText} - ${errorBody}`);
    }
    return res.json() as Promise<T>;
  } catch (error) {
    const fallback = getMockResponse<T>(service, path.startsWith('/') ? path : '/' + path, options);
    if (fallback !== null) {
      console.warn(`[OKAYO fallback] ${service}${path} served from local enterprise dataset.`, error);
      return fallback;
    }
    throw error;
  }
}
