--
-- PostgreSQL database dump
--

\restrict mtCBfFzJ8hatcS2sjKQOtJOlR3bJRNis3BcCgFA1qUteqaBe65b6lFPg7Qlygo4

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-12-07 16:08:25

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
-- TOC entry 902 (class 1247 OID 32963)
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
-- TOC entry 908 (class 1247 OID 32992)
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
    priorite integer,
    date_creation timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    date_echeance timestamp with time zone,
    date_cloture timestamp with time zone,
    demandeur_id integer NOT NULL,
    categorie_id integer NOT NULL,
    etape_courante_id integer,
    workflow_id integer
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
    responsable_id integer,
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
-- TOC entry 240 (class 1259 OID 40961)
-- Name: invitations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.invitations (
    id integer NOT NULL,
    utilisateur_id integer NOT NULL,
    token_hash text NOT NULL,
    date_creation timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    date_expiration timestamp with time zone NOT NULL,
    date_utilisation timestamp with time zone,
    cree_par integer NOT NULL,
    CONSTRAINT ck_invitations_expiration CHECK ((date_expiration > date_creation))
);


ALTER TABLE public.invitations OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 40960)
-- Name: invitations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.invitations ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.invitations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 238 (class 1259 OID 33004)
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    type public.type_notification NOT NULL,
    canal character varying(50) NOT NULL,
    date_creation timestamp with time zone DEFAULT CURRENT_TIMESTAMP CONSTRAINT notifications_date_envoi_not_null NOT NULL,
    statut_envoi character varying(50) DEFAULT 'EN_ATTENTE'::character varying NOT NULL,
    utilisateur_id integer NOT NULL,
    demande_id integer NOT NULL,
    titre character varying(150) NOT NULL,
    message text NOT NULL,
    est_lue boolean DEFAULT false NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 33003)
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
-- TOC entry 242 (class 1259 OID 65537)
-- Name: reinitialisations_mot_de_passe; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reinitialisations_mot_de_passe (
    id integer NOT NULL,
    utilisateur_id integer NOT NULL,
    token_hash text NOT NULL,
    date_creation timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    date_expiration timestamp with time zone NOT NULL,
    date_utilisation timestamp with time zone,
    CONSTRAINT ck_reinitialisations_expiration CHECK ((date_expiration > date_creation))
);


ALTER TABLE public.reinitialisations_mot_de_passe OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 65536)
-- Name: reinitialisations_mot_de_passe_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reinitialisations_mot_de_passe_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reinitialisations_mot_de_passe_id_seq OWNER TO postgres;

--
-- TOC entry 5150 (class 0 OID 0)
-- Dependencies: 241
-- Name: reinitialisations_mot_de_passe_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reinitialisations_mot_de_passe_id_seq OWNED BY public.reinitialisations_mot_de_passe.id;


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
    mot_de_passe_hash text,
    actif boolean DEFAULT true NOT NULL,
    date_creation timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    role_id integer NOT NULL,
    equipe_id integer,
    photo_profil text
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
-- TOC entry 236 (class 1259 OID 32968)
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
-- TOC entry 235 (class 1259 OID 32967)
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
-- TOC entry 4932 (class 2604 OID 65540)
-- Name: reinitialisations_mot_de_passe id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reinitialisations_mot_de_passe ALTER COLUMN id SET DEFAULT nextval('public.reinitialisations_mot_de_passe_id_seq'::regclass);


--
-- TOC entry 4956 (class 2606 OID 32851)
-- Name: categories categories_nom_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_nom_key UNIQUE (nom);


--
-- TOC entry 4958 (class 2606 OID 32849)
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- TOC entry 4964 (class 2606 OID 32906)
-- Name: demandes demandes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT demandes_pkey PRIMARY KEY (id);


--
-- TOC entry 4945 (class 2606 OID 32789)
-- Name: equipes equipes_nom_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipes
    ADD CONSTRAINT equipes_nom_key UNIQUE (nom);


--
-- TOC entry 4947 (class 2606 OID 32787)
-- Name: equipes equipes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipes
    ADD CONSTRAINT equipes_pkey PRIMARY KEY (id);


--
-- TOC entry 4960 (class 2606 OID 32863)
-- Name: etapes etapes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.etapes
    ADD CONSTRAINT etapes_pkey PRIMARY KEY (id);


--
-- TOC entry 4966 (class 2606 OID 32934)
-- Name: historique_statuts historique_statuts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historique_statuts
    ADD CONSTRAINT historique_statuts_pkey PRIMARY KEY (id);


--
-- TOC entry 4973 (class 2606 OID 40975)
-- Name: invitations invitations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_pkey PRIMARY KEY (id);


--
-- TOC entry 4975 (class 2606 OID 40977)
-- Name: invitations invitations_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_token_hash_key UNIQUE (token_hash);


--
-- TOC entry 4970 (class 2606 OID 33017)
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- TOC entry 4977 (class 2606 OID 65551)
-- Name: reinitialisations_mot_de_passe reinitialisations_mot_de_passe_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reinitialisations_mot_de_passe
    ADD CONSTRAINT reinitialisations_mot_de_passe_pkey PRIMARY KEY (id);


--
-- TOC entry 4979 (class 2606 OID 65553)
-- Name: reinitialisations_mot_de_passe reinitialisations_mot_de_passe_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reinitialisations_mot_de_passe
    ADD CONSTRAINT reinitialisations_mot_de_passe_token_hash_key UNIQUE (token_hash);


--
-- TOC entry 4941 (class 2606 OID 32779)
-- Name: roles roles_nom_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_nom_key UNIQUE (nom);


--
-- TOC entry 4943 (class 2606 OID 32777)
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- TOC entry 4962 (class 2606 OID 32865)
-- Name: etapes uq_etape_ordre; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.etapes
    ADD CONSTRAINT uq_etape_ordre UNIQUE (workflow_id, ordre);


--
-- TOC entry 4950 (class 2606 OID 32809)
-- Name: utilisateurs utilisateurs_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT utilisateurs_email_key UNIQUE (email);


--
-- TOC entry 4952 (class 2606 OID 32807)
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
-- TOC entry 4954 (class 2606 OID 32835)
-- Name: workflows workflows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workflows
    ADD CONSTRAINT workflows_pkey PRIMARY KEY (id);


--
-- TOC entry 4971 (class 1259 OID 40988)
-- Name: idx_invitations_utilisateur_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_invitations_utilisateur_id ON public.invitations USING btree (utilisateur_id);


--
-- TOC entry 4948 (class 1259 OID 32825)
-- Name: uq_equipe_responsable; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_equipe_responsable ON public.equipes USING btree (responsable_id) WHERE (responsable_id IS NOT NULL);


--
-- TOC entry 4984 (class 2606 OID 57344)
-- Name: etapes etapes_responsable_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.etapes
    ADD CONSTRAINT etapes_responsable_id_fkey FOREIGN KEY (responsable_id) REFERENCES public.utilisateurs(id) ON DELETE SET NULL;


--
-- TOC entry 4983 (class 2606 OID 32871)
-- Name: categories fk_categorie_workflow; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT fk_categorie_workflow FOREIGN KEY (workflow_id) REFERENCES public.workflows(id) ON DELETE SET NULL;


--
-- TOC entry 4986 (class 2606 OID 32912)
-- Name: demandes fk_demande_categorie; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT fk_demande_categorie FOREIGN KEY (categorie_id) REFERENCES public.categories(id) ON DELETE RESTRICT;


--
-- TOC entry 4987 (class 2606 OID 32907)
-- Name: demandes fk_demande_demandeur; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT fk_demande_demandeur FOREIGN KEY (demandeur_id) REFERENCES public.utilisateurs(id) ON DELETE RESTRICT;


--
-- TOC entry 4988 (class 2606 OID 32917)
-- Name: demandes fk_demande_etape; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT fk_demande_etape FOREIGN KEY (etape_courante_id) REFERENCES public.etapes(id) ON DELETE SET NULL;


--
-- TOC entry 4989 (class 2606 OID 90112)
-- Name: demandes fk_demandes_workflow; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.demandes
    ADD CONSTRAINT fk_demandes_workflow FOREIGN KEY (workflow_id) REFERENCES public.workflows(id) ON DELETE RESTRICT;


--
-- TOC entry 4980 (class 2606 OID 32820)
-- Name: equipes fk_equipe_responsable; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipes
    ADD CONSTRAINT fk_equipe_responsable FOREIGN KEY (responsable_id) REFERENCES public.utilisateurs(id) ON DELETE SET NULL;


--
-- TOC entry 4985 (class 2606 OID 32866)
-- Name: etapes fk_etape_workflow; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.etapes
    ADD CONSTRAINT fk_etape_workflow FOREIGN KEY (workflow_id) REFERENCES public.workflows(id) ON DELETE CASCADE;


--
-- TOC entry 4990 (class 2606 OID 32935)
-- Name: historique_statuts fk_historique_demande; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historique_statuts
    ADD CONSTRAINT fk_historique_demande FOREIGN KEY (demande_id) REFERENCES public.demandes(id) ON DELETE CASCADE;


--
-- TOC entry 4993 (class 2606 OID 33023)
-- Name: notifications fk_notification_demande; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notification_demande FOREIGN KEY (demande_id) REFERENCES public.demandes(id) ON DELETE CASCADE;


--
-- TOC entry 4994 (class 2606 OID 33018)
-- Name: notifications fk_notification_utilisateur; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notification_utilisateur FOREIGN KEY (utilisateur_id) REFERENCES public.utilisateurs(id) ON DELETE CASCADE;


--
-- TOC entry 4997 (class 2606 OID 65554)
-- Name: reinitialisations_mot_de_passe fk_reinitialisations_utilisateur; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reinitialisations_mot_de_passe
    ADD CONSTRAINT fk_reinitialisations_utilisateur FOREIGN KEY (utilisateur_id) REFERENCES public.utilisateurs(id) ON DELETE CASCADE;


--
-- TOC entry 4981 (class 2606 OID 32815)
-- Name: utilisateurs fk_utilisateur_equipe; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT fk_utilisateur_equipe FOREIGN KEY (equipe_id) REFERENCES public.equipes(id) ON DELETE SET NULL;


--
-- TOC entry 4982 (class 2606 OID 32810)
-- Name: utilisateurs fk_utilisateur_role; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT fk_utilisateur_role FOREIGN KEY (role_id) REFERENCES public.roles(id);


--
-- TOC entry 4991 (class 2606 OID 32981)
-- Name: validations fk_validation_demande; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.validations
    ADD CONSTRAINT fk_validation_demande FOREIGN KEY (demande_id) REFERENCES public.demandes(id) ON DELETE CASCADE;


--
-- TOC entry 4992 (class 2606 OID 32986)
-- Name: validations fk_validation_valideur; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.validations
    ADD CONSTRAINT fk_validation_valideur FOREIGN KEY (valideur_id) REFERENCES public.utilisateurs(id) ON DELETE RESTRICT;


--
-- TOC entry 4995 (class 2606 OID 40983)
-- Name: invitations invitations_cree_par_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_cree_par_fkey FOREIGN KEY (cree_par) REFERENCES public.utilisateurs(id) ON DELETE RESTRICT;


--
-- TOC entry 4996 (class 2606 OID 40978)
-- Name: invitations invitations_utilisateur_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_utilisateur_id_fkey FOREIGN KEY (utilisateur_id) REFERENCES public.utilisateurs(id) ON DELETE CASCADE;


-- Completed on 2026-12-07 16:08:25

--
-- PostgreSQL database dump complete
--

\unrestrict mtCBfFzJ8hatcS2sjKQOtJOlR3bJRNis3BcCgFA1qUteqaBe65b6lFPg7Qlygo4

