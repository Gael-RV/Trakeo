--
-- PostgreSQL database dump
--

\restrict JTdyqccjRVJMnGtodA2poPVQ4KvN7caXCpWowJtTad8UmpDLTCMqfZ4ixzK9D2E

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-10-08 23:02:00

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 905 (class 1247 OID 32963)
-- Name: decision_validation; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.decision_validation AS ENUM (
    'approuvee',
    'refusee'
);


ALTER TYPE public.decision_validation OWNER TO postgres;

--
-- TOC entry 893 (class 1247 OID 32877)
-- Name: statut_demande; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.statut_demande AS ENUM (
    'EN_ATTENTE',
    'EN_COURS',
    'APPROUVEE',
    'REFUSEE',
    'ANNULEE',
    'CLOTUREE'
);


ALTER TYPE public.statut_demande OWNER TO postgres;

--
-- TOC entry 911 (class 1247 OID 32992)
-- Name: type_notification; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.type_notification AS ENUM (
    'NOUVELLE_DEMANDE',
    'CHANGEMENT_STATUT',
    'RELANCE',
    'ESCALADE',
    'CLOTURE'
);


ALTER TYPE public.type_notification OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 228 (class 1259 OID 32837)
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    nom character varying(100) NOT NULL,
    description text,
    delai_relance_heures integer,
    delai_escalade_heures integer,
    actif boolean DEFAULT true NOT NULL,
    workflow_id integer,
    CONSTRAINT chk_delai_escalade CHECK (((delai_escalade_heures IS NULL) OR (delai_escalade_heures > 0))),
    CONSTRAINT chk_delai_relance CHECK (((delai_relance_heures IS NULL) OR (delai_relance_heures > 0)))
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 32836)
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.categories ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.categories_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 232 (class 1259 OID 32890)
-- Name: demandes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.demandes (
    id integer NOT NULL,
    titre character varying(200) NOT NULL,
    description text NOT NULL,
    statut public.statut_demande DEFAULT 'EN_ATTENTE'::public.statut_demande NOT NULL,
    priorite integer NOT NULL,
    date_creation timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    date_echeance timestamp with time zone,
    date_cloture timestamp with time zone,
    demandeur_id integer NOT NULL,
    categorie_id integer NOT NULL,
    etape_courante_id integer
);


ALTER TABLE public.demandes OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 32889)
-- Name: demandes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.demandes ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.demandes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 222 (class 1259 OID 32781)
-- Name: equipes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipes (
    id integer NOT NULL,
    nom character varying(100) NOT NULL,
    responsable_id integer
);


ALTER TABLE public.equipes OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 32780)
-- Name: equipes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.equipes ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.equipes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 230 (class 1259 OID 32853)
-- Name: etapes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.etapes (
    id integer NOT NULL,
    ordre integer NOT NULL,
    nom character varying(150) NOT NULL,
    delai_max_heures integer,
    workflow_id integer NOT NULL,
    CONSTRAINT chk_etape_delai CHECK (((delai_max_heures IS NULL) OR (delai_max_heures > 0))),
    CONSTRAINT chk_etape_ordre CHECK ((ordre > 0))
);


ALTER TABLE public.etapes OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 32852)
-- Name: etapes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.etapes ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.etapes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 242 (class 1259 OID 33029)
-- Name: evenements_webhook; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.evenements_webhook (
    id integer NOT NULL,
    type character varying(100) NOT NULL,
    payload jsonb NOT NULL,
    date_emission timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    statut_traitement character varying(50) DEFAULT 'EN_ATTENTE'::character varying NOT NULL
);


ALTER TABLE public.evenements_webhook OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 33028)
-- Name: evenements_webhook_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.evenements_webhook ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.evenements_webhook_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 234 (class 1259 OID 32923)
-- Name: historique_statuts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.historique_statuts (
    id integer NOT NULL,
    ancien_statut public.statut_demande,
    nouveau_statut public.statut_demande NOT NULL,
    date_changement timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    commentaire text,
    demande_id integer NOT NULL
);


ALTER TABLE public.historique_statuts OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 32922)
-- Name: historique_statuts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.historique_statuts ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.historique_statuts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 240 (class 1259 OID 33004)
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    type public.type_notification NOT NULL,
    canal character varying(50) NOT NULL,
    date_envoi timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    statut_envoi character varying(50) DEFAULT 'EN_ATTENTE'::character varying NOT NULL,
    utilisateur_id integer NOT NULL,
    demande_id integer NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 33003)
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.notifications ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.notifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 236 (class 1259 OID 32941)
-- Name: pieces_jointes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pieces_jointes (
    id integer NOT NULL,
    nom_fichier character varying(255) NOT NULL,
    chemin text NOT NULL,
    type_mime character varying(150) NOT NULL,
    taille bigint NOT NULL,
    date_ajout timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    demande_id integer NOT NULL,
    CONSTRAINT chk_piece_jointe_taille CHECK ((taille >= 0))
);


ALTER TABLE public.pieces_jointes OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 32940)
-- Name: pieces_jointes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.pieces_jointes ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.pieces_jointes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 220 (class 1259 OID 32769)
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    nom character varying(50) NOT NULL,
    description text
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 32768)
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.roles ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.roles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 224 (class 1259 OID 32791)
-- Name: utilisateurs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.utilisateurs (
    id integer NOT NULL,
    nom character varying(100) NOT NULL,
    prenom character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    mot_de_passe_hash text NOT NULL,
    actif boolean DEFAULT true NOT NULL,
    date_creation timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    role_id integer NOT NULL,
    equipe_id integer
);


ALTER TABLE public.utilisateurs OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 32790)
-- Name: utilisateurs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.utilisateurs ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.utilisateurs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 238 (class 1259 OID 32968)
-- Name: validations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.validations (
    id integer NOT NULL,
    decision public.decision_validation NOT NULL,
    motif text,
    date_validation timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    demande_id integer NOT NULL,
    valideur_id integer NOT NULL
);


ALTER TABLE public.validations OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 32967)
-- Name: validations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.validations ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.validations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 226 (class 1259 OID 32827)
-- Name: workflows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.workflows (
    id integer NOT NULL,
    nom character varying(150) NOT NULL,
    actif boolean DEFAULT true NOT NULL
);


ALTER TABLE public.workflows OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 32826)
-- Name: workflows_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.workflows ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.workflows_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 5143 (class 0 OID 32837)
-- Dependencies: 228
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (id, nom, description, delai_relance_heures, delai_escalade_heures, actif, workflow_id) FROM stdin;
\.


--
-- TOC entry 5147 (class 0 OID 32890)
-- Dependencies: 232
-- Data for Name: demandes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.demandes (id, titre, description, statut, priorite, date_creation, date_echeance, date_cloture, demandeur_id, categorie_id, etape_courante_id) FROM stdin;
\.


--
-- TOC entry 5137 (class 0 OID 32781)
-- Dependencies: 222
-- Data for Name: equipes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipes (id, nom, responsable_id) FROM stdin;
\.


--
-- TOC entry 5145 (class 0 OID 32853)
-- Dependencies: 230
-- Data for Name: etapes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.etapes (id, ordre, nom, delai_max_heures, workflow_id) FROM stdin;
\.


--
-- TOC entry 5157 (class 0 OID 33029)
-- Dependencies: 242
-- Data for Name: evenements_webhook; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.evenements_webhook (id, type, payload, date_emission, statut_traitement) FROM stdin;
\.


--
-- TOC entry 5149 (class 0 OID 32923)
-- Dependencies: 234
-- Data for Name: historique_statuts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.historique_statuts (id, ancien_statut, nouveau_statut, date_changement, commentaire, demande_id) FROM stdin;
\.


--
-- TOC entry 5155 (class 0 OID 33004)
-- Dependencies: 240
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, type, canal, date_envoi, statut_envoi, utilisateur_id, demande_id) FROM stdin;
\.


--
-- TOC entry 5151 (class 0 OID 32941)
-- Dependencies: 236
-- Data for Name: pieces_jointes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pieces_jointes (id, nom_fichier, chemin, type_mime, taille, date_ajout, demande_id) FROM stdin;
\.


--
-- TOC entry 5135 (class 0 OID 32769)
-- Dependencies: 220
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, nom, description) FROM stdin;
\.


--
-- TOC entry 5139 (class 0 OID 32791)
-- Dependencies: 224
-- Data for Name: utilisateurs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.utilisateurs (id, nom, prenom, email, mot_de_passe_hash, actif, date_creation, role_id, equipe_id) FROM stdin;
\.


--
-- TOC entry 5153 (class 0 OID 32968)
-- Dependencies: 238
-- Data for Name: validations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.validations (id, decision, motif, date_validation, demande_id, valideur_id) FROM stdin;
\.


--
-- TOC entry 5141 (class 0 OID 32827)
-- Dependencies: 226
-- Data for Name: workflows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.workflows (id, nom, actif) FROM stdin;
\.


--
-- TOC entry 5163 (class 0 OID 0)
-- Dependencies: 227
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categories_id_seq', 1, false);


--
-- TOC entry 5164 (class 0 OID 0)
-- Dependencies: 231
-- Name: demandes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.demandes_id_seq', 1, false);


--
-- TOC entry 5165 (class 0 OID 0)
-- Dependencies: 221
-- Name: equipes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.equipes_id_seq', 1, false);


--
-- TOC entry 5166 (class 0 OID 0)
-- Dependencies: 229
-- Name: etapes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.etapes_id_seq', 1, false);


--
-- TOC entry 5167 (class 0 OID 0)
-- Dependencies: 241
-- Name: evenements_webhook_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.evenements_webhook_id_seq', 1, false);


--
-- TOC entry 5168 (class 0 OID 0)
-- Dependencies: 233
-- Name: historique_statuts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.historique_statuts_id_seq', 1, false);


--
-- TOC entry 5169 (class 0 OID 0)
-- Dependencies: 239
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 1, false);


--
-- TOC entry 5170 (class 0 OID 0)
-- Dependencies: 235
-- Name: pieces_jointes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pieces_jointes_id_seq', 1, false);


--
-- TOC entry 5171 (class 0 OID 0)
-- Dependencies: 219
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 1, false);


--
-- TOC entry 5172 (class 0 OID 0)
-- Dependencies: 223
-- Name: utilisateurs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.utilisateurs_id_seq', 1, false);


--
-- TOC entry 5173 (class 0 OID 0)
-- Dependencies: 237
-- Name: validations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.validations_id_seq', 1, false);


--
-- TOC entry 5174 (class 0 OID 0)
-- Dependencies: 225
-- Name: workflows_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.workflows_id_seq', 1, false);


--
-- TOC entry 4954 (class 2606 OID 32851)
-- Name: categories categories_nom_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_nom_key UNIQUE (nom);


--
-- TOC entry 4956 (class 2606 OID 32849)
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- TOC entry 4962 (class 2606 OID 32906)
-- Name: demandes demandes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT demandes_pkey PRIMARY KEY (id);


--
-- TOC entry 4943 (class 2606 OID 32789)
-- Name: equipes equipes_nom_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipes
    ADD CONSTRAINT equipes_nom_key UNIQUE (nom);


--
-- TOC entry 4945 (class 2606 OID 32787)
-- Name: equipes equipes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipes
    ADD CONSTRAINT equipes_pkey PRIMARY KEY (id);


--
-- TOC entry 4958 (class 2606 OID 32863)
-- Name: etapes etapes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.etapes
    ADD CONSTRAINT etapes_pkey PRIMARY KEY (id);


--
-- TOC entry 4972 (class 2606 OID 33042)
-- Name: evenements_webhook evenements_webhook_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.evenements_webhook
    ADD CONSTRAINT evenements_webhook_pkey PRIMARY KEY (id);


--
-- TOC entry 4964 (class 2606 OID 32934)
-- Name: historique_statuts historique_statuts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historique_statuts
    ADD CONSTRAINT historique_statuts_pkey PRIMARY KEY (id);


--
-- TOC entry 4970 (class 2606 OID 33017)
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- TOC entry 4966 (class 2606 OID 32956)
-- Name: pieces_jointes pieces_jointes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pieces_jointes
    ADD CONSTRAINT pieces_jointes_pkey PRIMARY KEY (id);


--
-- TOC entry 4939 (class 2606 OID 32779)
-- Name: roles roles_nom_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_nom_key UNIQUE (nom);


--
-- TOC entry 4941 (class 2606 OID 32777)
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- TOC entry 4960 (class 2606 OID 32865)
-- Name: etapes uq_etape_ordre; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.etapes
    ADD CONSTRAINT uq_etape_ordre UNIQUE (workflow_id, ordre);


--
-- TOC entry 4948 (class 2606 OID 32809)
-- Name: utilisateurs utilisateurs_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT utilisateurs_email_key UNIQUE (email);


--
-- TOC entry 4950 (class 2606 OID 32807)
-- Name: utilisateurs utilisateurs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT utilisateurs_pkey PRIMARY KEY (id);


--
-- TOC entry 4968 (class 2606 OID 32980)
-- Name: validations validations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.validations
    ADD CONSTRAINT validations_pkey PRIMARY KEY (id);


--
-- TOC entry 4952 (class 2606 OID 32835)
-- Name: workflows workflows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workflows
    ADD CONSTRAINT workflows_pkey PRIMARY KEY (id);


--
-- TOC entry 4946 (class 1259 OID 32825)
-- Name: uq_equipe_responsable; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_equipe_responsable ON public.equipes USING btree (responsable_id) WHERE (responsable_id IS NOT NULL);


--
-- TOC entry 4976 (class 2606 OID 32871)
-- Name: categories fk_categorie_workflow; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT fk_categorie_workflow FOREIGN KEY (workflow_id) REFERENCES public.workflows(id) ON DELETE SET NULL;


--
-- TOC entry 4978 (class 2606 OID 32912)
-- Name: demandes fk_demande_categorie; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT fk_demande_categorie FOREIGN KEY (categorie_id) REFERENCES public.categories(id) ON DELETE RESTRICT;


--
-- TOC entry 4979 (class 2606 OID 32907)
-- Name: demandes fk_demande_demandeur; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT fk_demande_demandeur FOREIGN KEY (demandeur_id) REFERENCES public.utilisateurs(id) ON DELETE RESTRICT;


--
-- TOC entry 4980 (class 2606 OID 32917)
-- Name: demandes fk_demande_etape; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT fk_demande_etape FOREIGN KEY (etape_courante_id) REFERENCES public.etapes(id) ON DELETE SET NULL;


--
-- TOC entry 4973 (class 2606 OID 32820)
-- Name: equipes fk_equipe_responsable; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipes
    ADD CONSTRAINT fk_equipe_responsable FOREIGN KEY (responsable_id) REFERENCES public.utilisateurs(id) ON DELETE SET NULL;


--
-- TOC entry 4977 (class 2606 OID 32866)
-- Name: etapes fk_etape_workflow; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.etapes
    ADD CONSTRAINT fk_etape_workflow FOREIGN KEY (workflow_id) REFERENCES public.workflows(id) ON DELETE CASCADE;


--
-- TOC entry 4981 (class 2606 OID 32935)
-- Name: historique_statuts fk_historique_demande; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historique_statuts
    ADD CONSTRAINT fk_historique_demande FOREIGN KEY (demande_id) REFERENCES public.demandes(id) ON DELETE CASCADE;


--
-- TOC entry 4985 (class 2606 OID 33023)
-- Name: notifications fk_notification_demande; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notification_demande FOREIGN KEY (demande_id) REFERENCES public.demandes(id) ON DELETE CASCADE;


--
-- TOC entry 4986 (class 2606 OID 33018)
-- Name: notifications fk_notification_utilisateur; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notification_utilisateur FOREIGN KEY (utilisateur_id) REFERENCES public.utilisateurs(id) ON DELETE CASCADE;


--
-- TOC entry 4982 (class 2606 OID 32957)
-- Name: pieces_jointes fk_piece_jointe_demande; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pieces_jointes
    ADD CONSTRAINT fk_piece_jointe_demande FOREIGN KEY (demande_id) REFERENCES public.demandes(id) ON DELETE CASCADE;


--
-- TOC entry 4974 (class 2606 OID 32815)
-- Name: utilisateurs fk_utilisateur_equipe; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT fk_utilisateur_equipe FOREIGN KEY (equipe_id) REFERENCES public.equipes(id) ON DELETE SET NULL;


--
-- TOC entry 4975 (class 2606 OID 32810)
-- Name: utilisateurs fk_utilisateur_role; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT fk_utilisateur_role FOREIGN KEY (role_id) REFERENCES public.roles(id);


--
-- TOC entry 4983 (class 2606 OID 32981)
-- Name: validations fk_validation_demande; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.validations
    ADD CONSTRAINT fk_validation_demande FOREIGN KEY (demande_id) REFERENCES public.demandes(id) ON DELETE CASCADE;


--
-- TOC entry 4984 (class 2606 OID 32986)
-- Name: validations fk_validation_valideur; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.validations
    ADD CONSTRAINT fk_validation_valideur FOREIGN KEY (valideur_id) REFERENCES public.utilisateurs(id) ON DELETE RESTRICT;


-- Completed on 2026-10-08 23:02:00

--
-- PostgreSQL database dump complete
--

\unrestrict JTdyqccjRVJMnGtodA2poPVQ4KvN7caXCpWowJtTad8UmpDLTCMqfZ4ixzK9D2E

