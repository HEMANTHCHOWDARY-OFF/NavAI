import { tpl, mod, tp, st } from './helpers.js';

export const SAP_TEMPLATES = [
  tpl({
    id: 'sap-fundamentals',
    category: 'SAP',
    title: 'SAP S/4HANA & ERP Fundamentals',
    shortTitle: 'SAP S/4HANA Fundamentals',
    description:
      'Complete SAP S/4HANA & ERP roadmap divided into 3 priority tiers covering enterprise structure, SAP GUI & Fiori Launchpad, master data, end-to-end O2C/P2P/R2R processes, Universal Journal (ACDOCA), and SAP Activate implementation.',
    difficulty: 'beginner',
    tags: ['sap', 's4hana', 'erp', 'fiori', 'o2c', 'p2p', 'r2r', 'activate'],
    version: 1,
    modules: [
      mod(
        'Tier 1 · Must Master',
        'Highest priority SAP core: ERP architecture, SAP GUI & Fiori Launchpad navigation, enterprise org structure, master data, and core business processes.',
        [
          tp(
            '1. SAP Ecosystem, ERP Architecture & S/4HANA Overview',
            'Understand how SAP ERP evolved from R/3 and ECC to S/4HANA on the HANA in-memory database.',
            { difficulty: 'beginner', hours: 3, badge: 'recommended' },
            'CORE CONCEPTS',
            [
              st('SAP ECC vs S/4HANA Architecture', 'In-memory HANA columnar store, data footprint reduction, and simplified data model.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Deployment Models (On-Premise, Cloud, RISE)', 'Public Cloud vs Private Cloud vs On-Premise upgrade and extensibility boundaries.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Three-Tier System Landscape (DEV, QAS, PRD)', 'Client concept (MANDT), customizing vs workbench transports, and release flow.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Map a Company Landscape Across DEV/QAS/PRD', 'Document client roles (config, sandbox, unit test, QA, prod) and transport paths.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Compare ECC Tables vs S/4HANA Simplifications', 'Trace how index/aggregate tables collapsed into ACDOCA and MATDOC.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            ]
          ),
          tp(
            '2. SAP GUI & Fiori Launchpad Navigation',
            'Navigate both classic SAP GUI transactions and modern role-based SAP Fiori Launchpad apps fluently.',
            { difficulty: 'beginner', hours: 3, badge: 'recommended' },
            'NAVIGATION',
            [
              st('SAP GUI Transaction Codes & Shortcuts', 'Using /n, /o, /nend, favorites, command field, and technical field help (F1/F4).', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('SAP Fiori Launchpad, Spaces & Pages', 'Role-based tiles, analytical cards, semantic objects, and personalization.', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Spool, Background Jobs & Variants', 'Running reports in background (SM36/SM37), saving selection variants, and checking spools (SP01).', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Configure Favorites & Screen Variants in GUI', 'Save personal T-codes, enable technical names, and create a report variant.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
              st('Inspect Field Technical Info with F1 -> Technical Info', 'Identify underlying table and field names on any SAP screen.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            ]
          ),
          tp(
            '3. Enterprise Organizational Structure',
            'Connect legal, financial, logistics, and sales org units into a coherent enterprise model.',
            { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
            'ORG STRUCTURE',
            [
              st('Financial Org Units (Company, Company Code, Controlling Area)', 'Legal reporting entities vs management accounting boundaries.', 'left', 'ORG STRUCTURE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Logistics Org Units (Plant, Storage Location, Purchasing Org)', 'Where inventory is valued, stored, manufactured, and procured.', 'left', 'ORG STRUCTURE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Sales Org Units (Sales Org, Distribution Channel, Division)', 'Sales Area combinations and assignment to Company Code and Plant.', 'left', 'ORG STRUCTURE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Draw an End-to-End Enterprise Structure Diagram', 'Map 1 Controlling Area, 2 Company Codes, 3 Plants, and 2 Sales Areas.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Review Org Assignments in SPRO Enterprise Structure', 'Trace IMG paths under Enterprise Structure -> Definition & Assignment.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            ]
          ),
          tp(
            '4. Core Master Data (Business Partner & Material Master)',
            'Master the unified Business Partner model and Material Master views that drive every transaction.',
            { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
            'MASTER DATA',
            [
              st('Business Partner (BP) Unified Model', 'BP categories, groupings, roles (FLVN00/FLVN01 Vendor, FLCU00/FLCU01 Customer), and CVI.', 'left', 'MASTER DATA', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Material Master Views & Material Types', 'Basic, Purchasing, MRP, Sales, Accounting, and Plant-level data (ROH, HALB, FERT).', 'left', 'MASTER DATA', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('GL Accounts & Cost Centers', 'Chart of Accounts, operational vs group accounts, and cost center hierarchy.', 'left', 'MASTER DATA', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Create a Material Master Across Multiple Views (MM01)', 'Set up Basic Data, Purchasing, Sales, and Accounting 1 with moving average/standard price.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Create a Business Partner with Customer & Vendor Roles (BP)', 'Maintain General, Company Code, and Sales/Purchasing roles for one partner.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ]
          ),
          tp(
            '5. Core End-to-End Business Processes (P2P, O2C, R2R)',
            'Trace how procurement, sales, and finance integrate automatically through real-time postings.',
            { difficulty: 'beginner', hours: 4, badge: 'recommended' },
            'PROCESSES',
            [
              st('Procure-to-Pay (P2P) Flow', 'Purchase Requisition -> Purchase Order -> Goods Receipt -> Invoice Verification -> Payment.', 'left', 'PROCESSES', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Order-to-Cash (O2C) Flow', 'Sales Order -> Outbound Delivery -> Picking & PGI -> Billing -> Incoming Payment.', 'left', 'PROCESSES', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Record-to-Report (R2R) & Universal Journal (ACDOCA)', 'How every logistics movement posts real-time FI/CO entries into ACDOCA.', 'left', 'PROCESSES', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Trace Accounting Entries Across P2P & O2C', 'Write out Debit/Credit accounts for GR, IR, PGI, and Billing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Inspect Document Flow & Accounting Docs', 'Follow a Sales Order through Delivery, Billing, and FI Document (FB03).', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 2 · Strong Understanding',
        'Build practical fluency with SPRO/IMG configuration, Transport Management, Data Tables, Authorizations, and Data Migration.',
        [
          tp(
            '6. SPRO / IMG Configuration & Transport Management',
            'Configure SAP safely using Implementation Guide (IMG) activities and transport requests.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'CONFIGURATION',
            [
              st('SPRO & IMG Project Structure', 'Reference IMG vs Project IMG, customizing tables, and BC Sets.', 'left', 'CONFIGURATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Transport Organizer (SE09 / SE10 / STMS)', 'Workbench vs Customizing requests, tasks, release rules, and import queues.', 'left', 'CONFIGURATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Create, Document & Release a Customizing Transport', 'Group config changes cleanly under one TR and verify object list in SE09.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Compare Table Entries Across Clients (SCMP)', 'Identify configuration drift between DEV and QAS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            ]
          ),
          tp(
            '7. Data Browser, Reporting & Table Relationships',
            'Query SAP tables directly to troubleshoot data issues, validate postings, and write functional specs.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'DATA & REPORTING',
            [
              st('SE16N / SE16H Data Browser & Join Queries', 'Filtering key tables (MARA, MARC, EKKO, EKPO, VBAK, VBAP, ACDOCA).', 'left', 'DATA & REPORTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('SAP Query (SQVI / SQ01) & Fiori Analytical Apps', 'Creating quick ad-hoc joins and reading embedded CDS analytical queries.', 'left', 'DATA & REPORTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Build a QuickViewer Report (SQVI) Joining EKKO & EKPO', 'Join PO header and item tables and export to Excel cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Query ACDOCA in SE16N for a Company Code', 'Filter by Ledger 0L, Fiscal Year, and Document Number to verify postings.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            ]
          ),
          tp(
            '8. Security, Roles & Authorization Concepts',
            'Understand how SAP protects transactions, Fiori apps, and org-level data.',
            { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
            'AUTHORIZATIONS',
            [
              st('PFCG Roles, Authorization Objects & SU53', 'How T-codes, Fiori catalogs, and org levels map to authorization checks.', 'left', 'AUTHORIZATIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Segregation of Duties (SoD) Basics', 'Why vendor creation and payment release must be separated.', 'left', 'AUTHORIZATIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Diagnose a Missing Authorization Using SU53', 'Read an SU53 dump and identify the exact auth object and field value needed.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
              st('Design a Role Matrix for a Procurement Team', 'Separate Requester, Buyer, Receiver, and AP Clerk permissions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 3 · Advanced',
        'Deliver S/4HANA implementations using SAP Activate, Migration Cockpit, WRICEF functional specs, and integration patterns.',
        [
          tp(
            '9. SAP Activate Methodology & Fit-to-Standard',
            'Lead or contribute effectively to S/4HANA greenfield and brownfield projects.',
            { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
            'METHODOLOGY',
            [
              st('SAP Activate 6 Phases (Discover to Run)', 'Best Practices content, Fit-to-Standard workshops, and backlog management.', 'left', 'METHODOLOGY', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
              st('Clean Core Principles & Extensibility', 'In-app key user extensibility vs side-by-side BTP extensions.', 'left', 'METHODOLOGY', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Write a Fit-to-Standard Gap & WRICEF Specification', 'Document a business gap, standard workaround vs extension option, and test script.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '10. S/4HANA Migration Cockpit & System Integration',
            'Migrate legacy data cleanly and understand IDoc, OData, and RFC/BAPI integration.',
            { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
            'MIGRATION & INTEGRATION',
            [
              st('SAP S/4HANA Migration Cockpit (LTMC / Migrate Your Data)', 'Staging tables, XML templates, value mapping, and simulation runs.', 'left', 'MIGRATION & INTEGRATION', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
              st('IDocs (WE02/BD87), BAPIs & OData APIs', 'Monitoring failed inbound/outbound IDocs and choosing API-first integration.', 'left', 'MIGRATION & INTEGRATION', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Prepare a Material Master Migration Staging Sheet', 'Map legacy fields, validate mandatory attributes, and simulate error handling.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
              st('Troubleshoot a Failed IDoc Status 51 in WE02/BD87', 'Inspect status records, fix missing master data, and reprocess.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ]
          ),
        ]
      ),
    ],
  }),

  tpl({
    id: 'sap-abap',
    category: 'SAP',
    title: 'SAP ABAP & S/4HANA Development (RAP)',
    shortTitle: 'SAP ABAP & RAP',
    description:
      'Complete SAP ABAP developer roadmap divided into 3 priority tiers covering ADT in Eclipse, DDIC, Modern ABAP 7.5+ syntax, OOP, Debugging & Performance (SAT/ST05/ATC), CDS Views, Enhancements, and ABAP RESTful Application Programming (RAP).',
    difficulty: 'intermediate',
    tags: ['sap', 'abap', 'cds', 'rap', 'eclipse', 'adt', 'odata', 's4hana'],
    version: 1,
    modules: [
      mod(
        'Tier 1 · Must Master',
        'Core ABAP engineering: ADT in Eclipse, Data Dictionary (DDIC), Internal Tables, Open SQL, Modularization, and ABAP Objects.',
        [
          tp(
            '1. ABAP Development Tools (ADT) & Workbench Basics',
            'Set up modern ABAP development in Eclipse ADT alongside classic SE80/SE38 awareness.',
            { difficulty: 'beginner', hours: 3, badge: 'recommended' },
            'ENVIRONMENT',
            [
              st('Packages, Transport Requests & Naming Conventions', 'Z/Y namespaces, local objects ($TMP), and transportable packages.', 'left', 'ENVIRONMENT', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('ADT in Eclipse vs SE80/SE38', 'Using Eclipse shortcuts, code completion, element info (F2), and syntax checks.', 'left', 'ENVIRONMENT', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Create a Transportable Package & First ABAP Class in ADT', 'Implement IF_OO_ADT_CLASSRUN and output structured console data.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ]
          ),
          tp(
            '2. ABAP Data Dictionary (DDIC)',
            'Design relational database tables, reusable semantic types, foreign keys, and search helps.',
            { difficulty: 'beginner', hours: 4, badge: 'recommended' },
            'DATA DICTIONARY',
            [
              st('Domains, Data Elements & Structures', 'Technical attributes vs semantic labels (F1 help) and include structures.', 'left', 'DATA DICTIONARY', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Transparent Tables, Delivery Class & Buffering', 'Primary keys, MANDT client dependency, foreign keys, and technical settings.', 'left', 'DATA DICTIONARY', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
              st('Table Types, Views & Search Helps', 'Elementary vs collective search helps and lock objects (ENQUEUE/DEQUEUE).', 'left', 'DATA DICTIONARY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Build Z-Header & Z-Item Order Tables with Foreign Keys', 'Define domains, data elements, check table relationships, and lock objects.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
              st('Create a Custom Search Help & Attach to Table Field', 'Test F4 value help behavior with import/export parameters.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ]
          ),
          tp(
            '3. Modern ABAP 7.5+ Syntax, Internal Tables & Open SQL',
            'Write clean, expressive modern ABAP using inline declarations, table expressions, and modern SQL.',
            { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
            'CORE ABAP',
            [
              st('Standard, Sorted & Hashed Internal Tables', 'Choosing table kinds by read/write pattern and secondary keys.', 'left', 'CORE ABAP', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Inline Declarations, VALUE, COND, SWITCH & REDUCE', 'Eliminating boilerplate temp variables with modern constructor expressions.', 'left', 'CORE ABAP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Modern Open SQL (ABAP SQL)', 'Comma-separated fields, host variables (@), CASE, aggregates, and CTEs.', 'left', 'CORE ABAP', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Refactor Classic LOOP/READ TABLE to Modern Expressions', 'Use VALUE #( FOR ... ), FILTER #, and REDUCE # cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Write an Open SQL Join with Aggregation & CTE', 'Query ACDOCA/VBAK/VBAP in a single DB round-trip avoiding nested SELECTs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ]
          ),
          tp(
            '4. Object-Oriented ABAP (OO ABAP) & Clean Architecture',
            'Build testable, modular ABAP classes using interfaces, inheritance, exceptions, and factory patterns.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'OO ABAP',
            [
              st('Classes, Interfaces & Polymorphism', 'Designing against interfaces, visibility sections, and static vs instance members.', 'left', 'OO ABAP', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Class-Based Exceptions (CX_STATIC_CHECK / NO_CHECK)', 'Propagating structured errors with T100 message classes.', 'left', 'OO ABAP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('ABAP Unit Testing (CL_ABAP_UNIT_ASSERT)', 'Writing isolated unit tests with test doubles and local test classes.', 'left', 'OO ABAP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Build an Order Calculator Class with Interface & Unit Tests', 'Mock DB access via interface injection and assert edge cases with AUnit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '5. Debugging, SQL Trace & Code Quality (ATC)',
            'Diagnose production bugs and eliminate performance bottlenecks before code reaches QA.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'DIAGNOSTICS',
            [
              st('ABAP Debugger (/h, Watchpoints, Breakpoints)', 'Conditional breakpoints, modifying variables in flight, and debugging background/update tasks.', 'left', 'DIAGNOSTICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Performance Analysis (ST05 SQL Trace & SAT Runtime)', 'Detecting SELECT inside LOOP, full table scans, and expensive ABAP loops.', 'left', 'DIAGNOSTICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('ABAP Test Cockpit (ATC) & S/4HANA Readiness', 'Checking Clean Core, SQL injection, and HANA migration rules.', 'left', 'DIAGNOSTICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Run ST05 SQL Trace on a Slow Report & Fix N+1 Queries', 'Replace nested SELECTs with JOIN or FOR ALL ENTRIES (with empty check).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Clear All Priority-1 & 2 ATC Findings on a Custom Package', 'Fix missing ORDER BY, empty table checks, and deprecated statements.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 2 · Strong Understanding',
        'Master Core Data Services (CDS), Enhancements & BAdIs, BAPIs, and Classic/ALV Reporting.',
        [
          tp(
            '6. Core Data Services (CDS Views & Associations)',
            'Push data-intensive logic down to SAP HANA using CDS View Entities and semantic annotations.',
            { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
            'CDS VIEWS',
            [
              st('CDS View Entities vs Legacy DDIC-Based Views', 'Define View Entity syntax, associations, path expressions, and cardinality.', 'left', 'CDS VIEWS', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('VDM Layering (Basic, Composite, Consumption)', 'Virtual Data Model conventions, @UI/@Analytics annotations, and Access Controls (DCL).', 'left', 'CDS VIEWS', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Build a 3-Layer VDM CDS Hierarchy (I_ -> C_)', 'Expose a Consumption View with @UI.lineItem and DCL authorization check.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '7. Enhancement Framework, BAdIs & BAPIs',
            'Extend standard SAP processes cleanly without modifying SAP standard source code.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'ENHANCEMENTS',
            [
              st('New BAdIs (Enhancement Spots) vs Classic User Exits', 'Finding BAdIs via SE24/CL_EXITHANDLER or debugger, and implementing filter BAdIs.', 'left', 'ENHANCEMENTS', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Using Standard BAPIs & BAPI_TRANSACTION_COMMIT', 'Mapping BAPI structures, handling RETURN table errors, and commit/rollback discipline.', 'left', 'ENHANCEMENTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Implement a Filter-Dependent BAdI in Sales or Purchasing', 'Add custom validation on save and raise a clean error message.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Create a Sales Order or PO Programmatically via BAPI', 'Call BAPI_PO_CREATE1, check RETURN messages, and commit/rollback safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ]
          ),
          tp(
            '8. ALV Reporting, Forms & Background Processing',
            'Deliver interactive reports using CL_SALV_TABLE / IDA ALV and understand Adobe Forms / SmartForms.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'REPORTING & FORMS',
            [
              st('CL_SALV_TABLE & ALV with Integrated Data Access (IDA)', 'Pushing sorting, filtering, and paging to HANA for large datasets.', 'left', 'REPORTING & FORMS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Adobe Forms (SFP) & Output Management', 'Form interfaces, XML data bindings, and BRF+ output control in S/4HANA.', 'left', 'REPORTING & FORMS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Build an Interactive SALV Report with Custom Hotspot', 'Handle double-click/hotspot events to drill into FB03 or ME23N.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 3 · Advanced',
        'Build modern S/4HANA cloud-ready apps using ABAP RAP, OData V4, and Released APIs (Clean Core).',
        [
          tp(
            '9. ABAP RESTful Application Programming Model (RAP)',
            'Build full-stack transactional Fiori apps natively in S/4HANA using Managed and Unmanaged RAP.',
            { difficulty: 'advanced', hours: 5, badge: 'recommended' },
            'RAP ARCHITECTURE',
            [
              st('Behavior Definitions (BDEF) & Behavior Pools', 'Managed vs Unmanaged scenarios, draft handling, validations, and determinations.', 'left', 'RAP ARCHITECTURE', { difficulty: 'advanced', hours: 2, badge: 'recommended' }),
              st('EML (Entity Manipulation Language)', 'Reading, modifying, and testing RAP business objects programmatically.', 'left', 'RAP ARCHITECTURE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Build a Managed RAP App with Draft, Validation & Action', 'Create Root/Child CDS, BDEF with draft, Service Definition, and OData V4 Binding.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 2, badge: 'recommended' }),
              st('Write an EML Integration Test for Your RAP Business Object', 'Verify create, action execution, and validation failure via EML.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ]
          ),
          tp(
            '10. Clean Core, Released APIs & ABAP Cloud',
            'Develop upgrade-safe extensions using Tier-1 released SAP APIs and ABAP Cloud language rules.',
            { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
            'ABAP CLOUD',
            [
              st('3-Tier Extensibility Model (Tier 1, 2, 3)', 'Using C1-released objects, Cloudification Repository, and wrapper patterns.', 'left', 'ABAP CLOUD', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
              st('OData V4 Consumption & HTTP Client Integration', 'Calling external REST APIs from ABAP Cloud using Communication Arrangements.', 'left', 'ABAP CLOUD', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Audit a Classic Z-Program for ABAP Cloud Readiness', 'Replace unreleased table reads with released CDS views (I_*) and APIs.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
    ],
  }),

  tpl({
    id: 'sap-fico',
    category: 'SAP',
    title: 'SAP FICO (Finance & Controlling)',
    shortTitle: 'SAP FICO',
    description:
      'Complete SAP FICO roadmap divided into 3 priority tiers covering Enterprise Structure, General Ledger & Universal Journal (ACDOCA), Accounts Payable/Receivable, Asset Accounting, Controlling (Cost/Profit Centers, Internal Orders, COPA), and FI-MM/FI-SD Integration.',
    difficulty: 'intermediate',
    tags: ['sap', 'fico', 'fi', 'co', 'acdoca', 'finance', 'controlling', 's4hana'],
    version: 1,
    modules: [
      mod(
        'Tier 1 · Must Master',
        'Core Financial Accounting: Enterprise Structure, GL & ACDOCA, Accounts Payable (AP), Accounts Receivable (AR), and Document Posting.',
        [
          tp(
            '1. FI Enterprise Structure & Global Settings',
            'Configure the foundational financial structure required for every company code.',
            { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
            'GLOBAL SETTINGS',
            [
              st('Company Code, Fiscal Year Variant & Posting Periods', 'K4/V3 variants, OB52 open/close posting periods, and parallel currencies.', 'left', 'GLOBAL SETTINGS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Chart of Accounts (Operating, Group, Country)', 'OB13 setup, Account Groups (OBD4), and Retained Earnings Account (OB53).', 'left', 'GLOBAL SETTINGS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Document Types, Number Ranges & Tolerance Groups', 'SA/KR/KZ/DR/DZ document types, OBA7, and user/GL tolerance limits.', 'left', 'GLOBAL SETTINGS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Configure a New Company Code from Scratch in SPRO', 'Assign Chart of Accounts, Fiscal Year Variant, Posting Period Variant, and Field Status.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '2. General Ledger (FI-GL) & Universal Journal (ACDOCA)',
            'Master GL master data, ledgers, document splitting, and real-time postings in ACDOCA.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'GENERAL LEDGER',
            [
              st('GL Master Data (FS00) & Cost Element Integration', 'Balance Sheet vs P&L vs Primary/Secondary Cost Elements in S/4HANA.', 'left', 'GENERAL LEDGER', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Leading Ledger (0L) & Non-Leading / Extension Ledgers', 'Parallel accounting (IFRS vs Local GAAP) and Document Splitting.', 'left', 'GENERAL LEDGER', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('GL Postings, Reversals & Accruals (FB50, FB08, FBS1)', 'Parking vs posting, negative postings, and recurring entries.', 'left', 'GENERAL LEDGER', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Post, Park, Reverse & Inspect a GL Journal Entry (FB50/FB03)', 'Verify zero-balance Document Splitting across Profit Centers in ACDOCA.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '3. Accounts Payable (FI-AP) & Automatic Payment Program',
            'Manage vendor invoices, reconciliation accounts, down payments, and automated payment runs.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'ACCOUNTS PAYABLE',
            [
              st('Vendor BP Roles & Reconciliation Accounts', 'Linking subledger vendor balances automatically to GL Payable control accounts.', 'left', 'ACCOUNTS PAYABLE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Vendor Invoices, Credit Memos & Clearing (FB60, F-53)', 'Payment terms (OBB8), cash discounts, and partial/residual clearing.', 'left', 'ACCOUNTS PAYABLE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
              st('Automatic Payment Program (FBZP & F110)', 'House Banks (FI12), ranking order, payment methods, and DMEE payment files.', 'left', 'ACCOUNTS PAYABLE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Execute an End-to-End F110 Automatic Payment Run', 'Post vendor invoices in FB60, run F110 proposal, review exceptions, and execute payment.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '4. Accounts Receivable (FI-AR) & Dunning',
            'Track customer invoices, incoming payments, credit management, and dunning notices.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'ACCOUNTS RECEIVABLE',
            [
              st('Customer Invoices, Incoming Payments & Clearing (FB70, F-28)', 'Handling underpayments, overpayments, and reason codes.', 'left', 'ACCOUNTS RECEIVABLE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Dunning Configuration (FBMP) & Execution (F150)', 'Dunning levels, grace days, charges, and customer correspondence.', 'left', 'ACCOUNTS RECEIVABLE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Run Dunning (F150) on Overdue Customer Invoices', 'Create overdue open items, execute F150, and verify dunning level updates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 2 · Strong Understanding',
        'Master Asset Accounting (FI-AA), Controlling (CO), and cross-module FI-MM / FI-SD integration.',
        [
          tp(
            '5. Asset Accounting (FI-AA) in S/4HANA',
            'Manage fixed asset lifecycles from acquisition and depreciation to retirement.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'ASSET ACCOUNTING',
            [
              st('Chart of Depreciation, Asset Classes & Account Determination', 'AO90 GL mapping, depreciation areas (01 Book, 15 Tax), and technical clearing account.', 'left', 'ASSET ACCOUNTING', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Asset Acquisition, Depreciation (AFAB) & Retirement', 'External acquisition (F-90), asset transfer (ABUMN), and scrapping/sale.', 'left', 'ASSET ACCOUNTING', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Acquire an Asset, Run AFAB Depreciation & Retire It', 'Create asset (AS01), post acquisition, run AFAB test/prod, and inspect AW01N Asset Explorer.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '6. Controlling (CO): Cost Centers, Profit Centers & Internal Orders',
            'Track internal costs, allocations, budgets, and profitability across organizational segments.',
            { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
            'CONTROLLING',
            [
              st('Cost Center Accounting (CCA) & Allocations', 'Standard hierarchy, statistical key figures, Distribution (KSV5) vs Assessment (KSU5).', 'left', 'CONTROLLING', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Internal Orders & Settlement Rules', 'Real vs statistical orders, budgeting, availability control, and settlement (KO88).', 'left', 'CONTROLLING', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Profit Center Accounting (PCA)', 'Default assignment (OKB9) and balance sheet reporting by segment.', 'left', 'CONTROLLING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Run a Cost Center Assessment Cycle (KSU1/KSU5)', 'Post costs to an overhead center and allocate them to production cost centers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '7. FI-MM & FI-SD Automatic Account Determination',
            'Diagnose and configure how logistics transactions generate FI postings automatically.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'INTEGRATION',
            [
              st('FI-MM Integration (OBYC)', 'Valuation Class, Transaction Keys (BSX, WRX, GBB, PRD), and GR/IR clearing.', 'left', 'INTEGRATION', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('FI-SD Integration (VKOA)', 'Account Assignment Groups, Condition Types, and Revenue/Tax account determination.', 'left', 'INTEGRATION', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Troubleshoot a Missing OBYC/VKOA Account Error', 'Trace material valuation class and movement type to fix a blocked MIGO/VF01 posting.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 3 · Advanced',
        'Handle Margin Analysis (COPA), Foreign Currency Valuation, Tax (VAT/GST), and Financial Close.',
        [
          tp(
            '8. Margin Analysis (Account-Based COPA) & Product Costing',
            'Analyze customer and product profitability directly inside ACDOCA.',
            { difficulty: 'advanced', hours: 4, badge: 'recommended' },
            'PROFITABILITY',
            [
              st('Margin Analysis vs Costing-Based COPA', 'Characteristics, COGS split, price variance split, and real-time profitability.', 'left', 'PROFITABILITY', { difficulty: 'advanced', hours: 2, badge: 'recommended' }),
              st('Standard Cost Estimate (CK11N / CK24) & Variances', 'BOM + Routing rollup into material standard price.', 'left', 'PROFITABILITY', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Trace a Sales Billing Posting into Margin Analysis', 'Verify COGS split and revenue characteristics on the ACDOCA line items.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '9. Period-End & Year-End Financial Close',
            'Execute foreign currency revaluation, GR/IR clearing, and balance carryforward.',
            { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
            'FINANCIAL CLOSE',
            [
              st('Foreign Currency Valuation (FAGL_FCV) & Tax (FTXP)', 'Unrealized gain/loss postings with automatic reversal on day 1 of next period.', 'left', 'FINANCIAL CLOSE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
              st('Balance Carryforward (FAGLGVTR) & Financial Statements', 'Financial Statement Version (OB58) and audit trail checks.', 'left', 'FINANCIAL CLOSE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Execute FAGL_FCV Foreign Currency Revaluation Run', 'Post an FX invoice, update exchange rate (OB08), and run month-end revaluation.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
    ],
  }),

  tpl({
    id: 'sap-mm',
    category: 'SAP',
    title: 'SAP MM (Materials Management & Sourcing)',
    shortTitle: 'SAP MM',
    description:
      'Complete SAP MM roadmap divided into 3 priority tiers covering MM Enterprise Structure, Material & Vendor Master, Procure-to-Pay (P2P), Pricing & Release Strategy, Inventory Management, Valuation & OBYC, MRP, and Special Procurement.',
    difficulty: 'intermediate',
    tags: ['sap', 'mm', 'p2p', 'procurement', 'inventory', 'mrp', 'obyc', 's4hana'],
    version: 1,
    modules: [
      mod(
        'Tier 1 · Must Master',
        'Core Materials Management: Enterprise Structure, Master Data, full Procure-to-Pay (P2P) cycle, and Inventory Movements.',
        [
          tp(
            '1. MM Enterprise Structure & Master Data',
            'Configure Plants, Storage Locations, Purchasing Orgs, and maintain clean Material & Vendor masters.',
            { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
            'FOUNDATIONS',
            [
              st('Plant, Storage Location & Purchasing Organization', 'Plant-specific vs Cross-Plant vs Centralized Purchasing Org models.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Material Master & Material Types (ROH, HALB, FERT, NLAG)', 'Number ranges, valuation control, price control (S vs V), and quantity/value updating.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
              st('Purchasing Info Record (ME11) & Source List (ME01)', 'Linking vendor, material, price conditions, and preferred suppliers.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Create Material, Vendor BP & Info Record', 'Set up a raw material (ROH), vendor with purchasing role, and Purchasing Info Record.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '2. Procure-to-Pay (P2P) Execution Cycle',
            'Execute and troubleshoot the complete purchasing flow from requisition to invoice verification.',
            { difficulty: 'beginner', hours: 4.5, badge: 'recommended' },
            'PROCUREMENT',
            [
              st('Purchase Requisition (ME51N) & RFQ / Quotation', 'Internal demand, source determination, and price comparison (ME49).', 'left', 'PROCUREMENT', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Purchase Order (ME21N) & Account Assignment', 'Standard stock PO vs Account-assigned PO (Cost Center K, Asset A, Order F).', 'left', 'PROCUREMENT', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
              st('Goods Receipt (MIGO) & Invoice Verification (MIRO)', '3-way match (PO vs GR vs Invoice), tolerances, and blocking/releasing invoices.', 'left', 'PROCUREMENT', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Run Full P2P: ME51N -> ME21N -> MIGO -> MIRO', 'Post GR and Invoice, then verify PO History tab and FI accounting documents.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '3. Inventory Management & Movement Types',
            'Control stock types, goods movements, reservations, and stock transfers accurately.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'INVENTORY',
            [
              st('Stock Types (Unrestricted, Quality Inspection, Blocked)', 'Moving stock between statuses and tracking stock overview (MMBE / MB52).', 'left', 'INVENTORY', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Key Movement Types (101, 102, 201, 261, 301, 311, 561)', 'GR, cancellation, cost center issue, production issue, plant/sloc transfer, initial upload.', 'left', 'INVENTORY', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Execute Goods Issue (201) & Transfer Posting (311) in MIGO', 'Verify stock reduction in MMBE and material document in MATDOC.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 2 · Strong Understanding',
        'Configure MM Pricing Procedures, Release Strategies, Automatic Account Determination (OBYC), and Physical Inventory.',
        [
          tp(
            '4. MM Pricing Procedure & Condition Technique',
            'Structure gross price, discounts, freight, and taxes using the condition technique.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'PRICING',
            [
              st('Condition Tables, Access Sequences & Calculation Schema', 'M/03, M/07, M/08 configuration and schema determination by vendor/purchasing org.', 'left', 'PRICING', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Planned Delivery Costs & Freight Clearing', 'Accruing freight at GR and clearing in MIRO.', 'left', 'PRICING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Configure a Custom Discount & Freight Condition in PO Pricing', 'Create condition record (MEK1) and verify calculation in ME21N.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '5. Release Strategy & Flexible Workflow',
            'Enforce multi-level approval rules on Purchase Requisitions and Purchase Orders.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'APPROVALS',
            [
              st('Classic Classification-Based Release Strategy', 'Characteristics (CT04), Class (CL02), Release Groups, Codes, and Indicators.', 'left', 'APPROVALS', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('S/4HANA Flexible Workflow for Procurement', 'Fiori-based approval rules by amount, cost center, and purchasing group.', 'left', 'APPROVALS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Set Up a Value-Based PO Release Strategy', 'Trigger approval for POs > 5,000 and approve via ME29N / Fiori My Inbox.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '6. Valuation, Account Determination (OBYC) & Physical Inventory',
            'Connect MM movements to GL accounts and reconcile physical warehouse counts.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'VALUATION & PI',
            [
              st('Valuation Area, Valuation Class & OBYC Mapping', 'How BSX, WRX, GBB (VBR/VAX), and PRD determine GL accounts.', 'left', 'VALUATION & PI', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Physical Inventory Process (MI01, MI04, MI07)', 'Create PI doc, enter count, post inventory differences, and cycle counting.', 'left', 'VALUATION & PI', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Execute a Full Physical Inventory Count & Post Variance', 'Run MI01 -> MI04 -> MI07 and inspect the resulting FI inventory adjustment.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 3 · Advanced',
        'Handle Special Procurement (Subcontracting, Consignment, STO), MRP Live, and Split Valuation.',
        [
          tp(
            '7. Special Procurement: Subcontracting, Consignment & STO',
            'Manage complex supply chain flows across plants and external contract manufacturers.',
            { difficulty: 'advanced', hours: 4, badge: 'recommended' },
            'SPECIAL PROCUREMENT',
            [
              st('Subcontracting (Item Cat L) & Component Provision (ME2O)', 'BOM explosion, 541 transfer to vendor stock, and 543 component consumption at GR.', 'left', 'SPECIAL PROCUREMENT', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
              st('Vendor Consignment (Item Cat K) & Stock Transport Orders', 'Liability only on consumption (411 K) and inter/intra-company STOs.', 'left', 'SPECIAL PROCUREMENT', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Execute an End-to-End Subcontracting Cycle', 'Transfer components (541), receive finished good (101/543), and verify stock.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '8. MRP Live (MD01N) & Split Valuation',
            'Automate replenishment planning and value identical materials differently by origin or quality.',
            { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
            'MRP & VALUATION',
            [
              st('MRP Types (PD, VB), Lot Sizing & MD04 Stock/Requirements List', 'Reorder point planning vs deterministic MRP and PR generation.', 'left', 'MRP & VALUATION', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
              st('Split Valuation (OMWC)', 'Separate valuation types (e.g. Domestic vs Imported, New vs Refurbished).', 'left', 'MRP & VALUATION', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Run MRP (MD01N/MD02) & Convert Planned PR to PO', 'Set reorder point on a material, deplete stock below threshold, and inspect MD04.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
    ],
  }),

  tpl({
    id: 'sap-sd',
    category: 'SAP',
    title: 'SAP SD (Sales & Distribution)',
    shortTitle: 'SAP SD',
    description:
      'Complete SAP SD roadmap divided into 3 priority tiers covering Sales Enterprise Structure, Customer/Material Master, Order-to-Cash (O2C), Pricing Condition Technique, Availability Check (ATP) & Credit Management, Copy Control, and Special Sales.',
    difficulty: 'intermediate',
    tags: ['sap', 'sd', 'o2c', 'sales', 'pricing', 'billing', 'atp', 's4hana'],
    version: 1,
    modules: [
      mod(
        'Tier 1 · Must Master',
        'Core Sales & Distribution: Enterprise Structure, Customer BP Master, and end-to-end Order-to-Cash (O2C) execution.',
        [
          tp(
            '1. SD Enterprise Structure & Master Data',
            'Define Sales Organizations, Distribution Channels, Divisions, Shipping Points, and Customer Masters.',
            { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
            'FOUNDATIONS',
            [
              st('Sales Area, Shipping Point & Plant Assignment', 'How Sales Org + Dist Channel + Division combine and link to Shipping Points.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Customer Master (BP) & Partner Functions', 'Sold-to (SP), Ship-to (SH), Bill-to (BP), and Payer (PY) partner roles.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
              st('Customer-Material Info Record (VD51)', 'Customer-specific material numbers, delivery tolerances, and plant overrides.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Set Up a Customer BP with Separate Ship-To & Payer Partners', 'Maintain Sales Area data, Incoterms, Payment Terms, and Shipping Conditions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '2. Order-to-Cash (O2C) Process Execution',
            'Execute Inquiries, Quotations, Sales Orders, Deliveries, PGI, and Billing seamlessly.',
            { difficulty: 'beginner', hours: 4.5, badge: 'recommended' },
            'ORDER TO CASH',
            [
              st('Pre-Sales & Sales Order Processing (VA11, VA21, VA01)', 'Document types (OR, RE, CR), Item Categories (TAN), and Schedule Line Categories (CP).', 'left', 'ORDER TO CASH', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
              st('Outbound Delivery, Picking & Post Goods Issue (VL01N)', 'Shipping point determination, warehouse picking, and inventory/COGS posting at PGI.', 'left', 'ORDER TO CASH', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Billing & Revenue Recognition (VF01 / VF04)', 'F2 invoices, cancellation (VF11), and release to FI accounting.', 'left', 'ORDER TO CASH', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Run Full O2C: VA01 -> VL01N (Pick & PGI) -> VF01', 'Verify Document Flow, COGS posting at PGI, and Customer AR posting at Billing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '3. Determination Rules (Item Category, Schedule Line, Shipping)',
            'Understand how SAP SD automatically derives item behavior, delivery scheduling, and routes.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'DETERMINATION',
            [
              st('Item Category Determination (VOV4)', 'Sales Doc Type + Item Cat Group + Usage + Higher-Level Item -> Item Category.', 'left', 'DETERMINATION', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Shipping Point & Route Determination', 'Shipping Condition + Loading Group + Delivering Plant -> Shipping Point (OVL2).', 'left', 'DETERMINATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Diagnose & Fix a Missing Item Category / Shipping Point Error', 'Trace VOV4 and OVL2 tables to resolve a blocked VA01 order.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 2 · Strong Understanding',
        'Master SD Pricing, Availability Check (ATP), Credit Management (FSCM), and Copy Control.',
        [
          tp(
            '4. SD Pricing Procedure & Condition Technique',
            'Build flexible pricing schemas with base prices, discounts, surcharges, freight, and taxes.',
            { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
            'PRICING',
            [
              st('Condition Tables, Access Sequences & Pricing Procedure (V/08)', 'PR00/PPR0, K004/K007, MWST, VPRS cost, and Pricing Procedure determination (OVKK).', 'left', 'PRICING', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
              st('Condition Exclusion & Pricing Analysis', 'Reading the Pricing Analysis log inside VA02/VA03 to debug missing conditions.', 'left', 'PRICING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Create a Custom Discount Condition Type & Maintain VK11', 'Add it to Pricing Procedure V/08, maintain VK11, and verify in VA01 Analysis.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '5. Availability Check (ATP) & SAP Credit Management (FSCM)',
            'Confirm realistic delivery dates and protect the business from customer credit risk.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'ATP & CREDIT',
            [
              st('ATP Scope of Check (OVZ9) & Backward/Forward Scheduling', 'Checking stock, open POs, and deliveries to confirm schedule lines (CO09).', 'left', 'ATP & CREDIT', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('S/4HANA Credit Management (UKM_BP / VKM1)', 'Credit segments, risk classes, credit checks, and releasing blocked orders.', 'left', 'ATP & CREDIT', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Trigger & Release a Credit-Blocked Sales Order', 'Exceed customer credit limit in UKM_BP, create VA01 order, and release via UKM_MY_DCDS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '6. Copy Control & Output Management',
            'Control how data flows from Order to Delivery to Billing and how invoices are output.',
            { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
            'COPY & OUTPUT',
            [
              st('Copy Control (VTAA, VTLA, VTFA)', 'Header/Item copy requirements, data transfer routines, and billing quantity rules.', 'left', 'COPY & OUTPUT', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('BRF+ Output Management vs NACE', 'Configuring invoice emails/PDFs via OPD in S/4HANA.', 'left', 'COPY & OUTPUT', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Configure Billing Copy Control & Inspect Invoice Split Rules', 'Compare billing split behavior when payer or payment terms differ.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 3 · Advanced',
        'Handle Returns, Credit/Debit Memos, Third-Party Sales, Intercompany Billing, and Settlement Management.',
        [
          tp(
            '7. Returns, Credit/Debit Memos & Third-Party Orders',
            'Manage post-sales adjustments and drop-ship vendor fulfillment.',
            { difficulty: 'advanced', hours: 4, badge: 'recommended' },
            'SPECIAL SALES',
            [
              st('Returns (RE), Return Delivery (LR) & Credit Memo (G2)', 'Order reasons, billing blocks, and quality inspection stock return.', 'left', 'SPECIAL SALES', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
              st('Third-Party Order Processing (TAS) & Individual PO (TAB)', 'Auto-creating PR from Sales Order and billing after vendor MIRO.', 'left', 'SPECIAL SALES', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Execute a Third-Party Drop-Ship Order (TAS)', 'Create VA01 -> auto PR -> ME21N PO -> MIGO/MIRO -> VF01 customer invoice.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '8. Intercompany Sales & Condition Contract Management',
            'Bill across sister company codes and manage customer rebates in S/4HANA.',
            { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
            'INTERCOMPANY & REBATES',
            [
              st('Intercompany Sales Processing (IV Billing)', 'Delivering plant in a different Company Code and automatic EDI/IDoc AP posting.', 'left', 'INTERCOMPANY & REBATES', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
              st('Condition Contract Management (WCOCO)', 'Modern S/4HANA replacement for classic SD rebates.', 'left', 'INTERCOMPANY & REBATES', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Trace an Intercompany O2C Flow (F2 + IV)', 'Verify both external customer invoice (F2) and internal intercompany invoice (IV).', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
    ],
  }),

  tpl({
    id: 'sap-btp-fiori',
    category: 'SAP',
    title: 'SAP BTP, Fiori & CAP Full-Stack',
    shortTitle: 'SAP BTP & Fiori',
    description:
      'Complete SAP BTP & Fiori developer roadmap divided into 3 priority tiers covering BTP Cockpit, Cloud Foundry & XSUAA, SAPUI5 & Fiori Elements, Cloud Application Programming Model (CAP), Integration Suite (CPI), and Clean Core side-by-side extensions.',
    difficulty: 'intermediate',
    tags: ['sap', 'btp', 'fiori', 'sapui5', 'cap', 'cpi', 'cloud', 'odata'],
    version: 1,
    modules: [
      mod(
        'Tier 1 · Must Master',
        'Core SAP BTP & Fiori: BTP Cockpit architecture, SAPUI5 / Fiori Elements, and OData V4 data binding.',
        [
          tp(
            '1. SAP BTP Architecture, Cockpit & Security (XSUAA)',
            'Navigate Global Accounts, Subaccounts, Cloud Foundry spaces, Destinations, and BTP authentication.',
            { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
            'BTP FOUNDATIONS',
            [
              st('Global Accounts, Subaccounts, Entitlements & CF Spaces', 'Managing service plans, quotas, and multi-target applications (MTA).', 'left', 'BTP FOUNDATIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
              st('Destinations, Cloud Connector & Connectivity Service', 'Connecting BTP cloud apps securely to on-premise S/4HANA systems.', 'left', 'BTP FOUNDATIONS', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('XSUAA, Role Collections & App Router', 'xs-security.json scopes, JWT token propagation, and Principal Propagation.', 'left', 'BTP FOUNDATIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Configure an OData Destination & Verify Cloud Connector', 'Test a BTP Destination pointing to an S/4HANA or mock OData endpoint.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            ]
          ),
          tp(
            '2. SAPUI5 & Fiori Design Guidelines',
            'Build responsive, enterprise-grade web apps using SAPUI5 MVC architecture and Fiori UX patterns.',
            { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
            'SAPUI5 & FIORI',
            [
              st('SAPUI5 MVC, XML Views & Controllers', 'sap.m controls, manifest.json descriptor, routing, and i18n resource bundles.', 'left', 'SAPUI5 & FIORI', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
              st('Data Binding (JSONModel & ODataModel V2/V4)', 'Expression binding, formatters, list aggregation binding, and two-way binding.', 'left', 'SAPUI5 & FIORI', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Fiori Elements (List Report & Object Page)', 'Generating zero-boilerplate UIs directly from CDS/OData UI annotations.', 'left', 'SAPUI5 & FIORI', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Build a Fiori Elements List Report + Object Page App', 'Use SAP Business Application Studio (BAS) / Fiori Tools to bind an OData V4 service.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 2 · Strong Understanding',
        'Build scalable backend services with SAP Cloud Application Programming Model (CAP) and HANA Cloud.',
        [
          tp(
            '3. SAP Cloud Application Programming Model (CAP)',
            'Model domain entities in CDS, expose OData V4 services, and implement custom Node.js/Java handlers.',
            { difficulty: 'intermediate', hours: 5, badge: 'recommended' },
            'CAP BACKEND',
            [
              st('CDS Domain Modeling & Service Definitions', 'Entities, aspects (cuid, managed), compositions, and projections.', 'left', 'CAP BACKEND', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Custom Event Handlers (before, on, after)', 'Implementing business validations, actions, and error handling in Node.js/TS.', 'left', 'CAP BACKEND', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
              st('CAP Authorization (@requires, @restrict)', 'Declarative role-based and instance-based access control.', 'left', 'CAP BACKEND', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Build & Test a CAP Service with Validation & Custom Action', 'Run `cds watch`, test OData V4 endpoints, and write automated Jest/Mocha tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
            ]
          ),
          tp(
            '4. SAP HANA Cloud & Remote S/4HANA Consumption',
            'Persist CAP data in SAP HANA Cloud and mash up live S/4HANA OData APIs.',
            { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
            'DATA & MASHUPS',
            [
              st('HDI Containers & HANA Cloud Deployment', 'Deploying CDS artifacts to HANA Cloud via `cds build` and MTA.', 'left', 'DATA & MASHUPS', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
              st('Consuming External S/4HANA APIs in CAP (cds.connect.to)', 'Importing EDMX metadata and querying Business Partner / Sales Order APIs.', 'left', 'DATA & MASHUPS', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Mash Up a Local CAP Entity with S/4HANA Business Partner API', 'Import API_BUSINESS_PARTNER EDMX and enrich local orders with live partner names.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
      mod(
        'Tier 3 · Advanced',
        'Orchestrate enterprise integrations with SAP Integration Suite (CPI) and automate BTP CI/CD.',
        [
          tp(
            '5. SAP Integration Suite (Cloud Integration / CPI)',
            'Design resilient iFlows connecting SAP and non-SAP systems with transformations and error handling.',
            { difficulty: 'advanced', hours: 4, badge: 'recommended' },
            'INTEGRATION SUITE',
            [
              st('iFlow Patterns, Adapters & Message Mapping', 'HTTP, OData, SFTP, IDoc, SOAP adapters, Content Modifier, and Groovy scripts.', 'left', 'INTEGRATION SUITE', { difficulty: 'advanced', hours: 2, badge: 'recommended' }),
              st('Exception Subprocesses, Retries & API Management', 'Dead-letter handling, Data Store, and API proxies with rate limiting.', 'left', 'INTEGRATION SUITE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Design an iFlow with Content Modifier, Mapping & Error Handling', 'Transform a JSON payload to XML/OData and catch HTTP errors gracefully.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
          tp(
            '6. MTA Packaging, SAP Build Work Zone & CI/CD',
            'Deploy production-ready multi-target applications to Cloud Foundry and expose them in Work Zone.',
            { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
            'DELIVERY & OPS',
            [
              st('mta.yaml Descriptor & Managed App Router', 'Wiring DB, SRV, UI, XSUAA, and Destination modules cleanly.', 'left', 'DELIVERY & OPS', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
              st('SAP Build Work Zone & CI/CD Pipelines', 'Publishing HTML5 apps to Work Zone and automating `mbt build` + `cf deploy`.', 'left', 'DELIVERY & OPS', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            ],
            'PRACTICE',
            [
              st('Package & Validate an MTA Project with `mbt build`', 'Verify mta.yaml module dependencies, XSUAA bindings, and destination routes.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            ]
          ),
        ]
      ),
    ],
  }),
];
