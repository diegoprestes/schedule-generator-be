--
-- PostgreSQL database dump
--

\restrict Ya1Tw2ouRHke2k2pSeajxI7uATsfBPanaTkrctoQwaTWKfSjB5XbW0aDEmDhnTF

-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.4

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
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: bath_schedule_days; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bath_schedule_days (
    id integer NOT NULL,
    bath_id text NOT NULL,
    date text NOT NULL,
    first_pair text NOT NULL,
    second_pair text NOT NULL
);


--
-- Name: bath_schedule_days_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.bath_schedule_days_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bath_schedule_days_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bath_schedule_days_id_seq OWNED BY public.bath_schedule_days.id;


--
-- Name: bath_schedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bath_schedules (
    id text NOT NULL,
    start_date text NOT NULL,
    participants text NOT NULL,
    days_off text NOT NULL,
    created_at text NOT NULL
);


--
-- Name: order_schedule_days; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_schedule_days (
    id integer NOT NULL,
    order_id text NOT NULL,
    date text NOT NULL,
    day_off boolean NOT NULL,
    participants text NOT NULL
);


--
-- Name: order_schedule_days_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_schedule_days_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_schedule_days_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_schedule_days_id_seq OWNED BY public.order_schedule_days.id;


--
-- Name: order_schedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_schedules (
    id text NOT NULL,
    start_date text NOT NULL,
    participants text NOT NULL,
    days_off text NOT NULL,
    created_at text NOT NULL
);


--
-- Name: routine_schedule_weeks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.routine_schedule_weeks (
    id integer NOT NULL,
    routine_id text NOT NULL,
    date text NOT NULL,
    participants text NOT NULL
);


--
-- Name: routine_schedule_weeks_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.routine_schedule_weeks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: routine_schedule_weeks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.routine_schedule_weeks_id_seq OWNED BY public.routine_schedule_weeks.id;


--
-- Name: routine_schedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.routine_schedules (
    id text NOT NULL,
    start_date text NOT NULL,
    participants text NOT NULL,
    tasks text NOT NULL,
    created_at text NOT NULL
);


--
-- Name: bath_schedule_days id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bath_schedule_days ALTER COLUMN id SET DEFAULT nextval('public.bath_schedule_days_id_seq'::regclass);


--
-- Name: order_schedule_days id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_schedule_days ALTER COLUMN id SET DEFAULT nextval('public.order_schedule_days_id_seq'::regclass);


--
-- Name: routine_schedule_weeks id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routine_schedule_weeks ALTER COLUMN id SET DEFAULT nextval('public.routine_schedule_weeks_id_seq'::regclass);


--
-- Data for Name: bath_schedule_days; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bath_schedule_days (id, bath_id, date, first_pair, second_pair) FROM stdin;
1	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-13	["Jessica","Bete"]	["Francine","Luana"]
2	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-14	["Jessica","Francine"]	["Bete","Luana"]
3	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-15	["Jessica","Luana"]	["Bete","Francine"]
4	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-16	["Jessica","Bete"]	["Luana","Francine"]
5	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-17	["Jessica","Francine"]	["Luana","Bete"]
6	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-18	["Jessica","Luana"]	["Francine","Bete"]
7	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-19	["Jessica","Bete"]	["Francine","Luana"]
8	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-20	["Jessica","Francine"]	["Bete","Luana"]
9	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-22	["Jessica","Luana"]	["Bete","Francine"]
10	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-23	["Jessica","Bete"]	["Luana","Francine"]
11	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-24	["Jessica","Francine"]	["Luana","Bete"]
12	6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-25	["Jessica","Luana"]	["Francine","Bete"]
25	c71b4d55-192a-455a-afb5-bccf780700b0	2026-06-26	["Jessica","Bete"]	["Francine","Luana"]
26	c71b4d55-192a-455a-afb5-bccf780700b0	2026-06-27	["Jessica","Francine"]	["Bete","Luana"]
27	c71b4d55-192a-455a-afb5-bccf780700b0	2026-06-28	["Jessica","Luana"]	["Bete","Francine"]
28	c71b4d55-192a-455a-afb5-bccf780700b0	2026-06-29	["Jessica","Bete"]	["Luana","Francine"]
29	c71b4d55-192a-455a-afb5-bccf780700b0	2026-06-30	["Jessica","Francine"]	["Luana","Bete"]
30	c71b4d55-192a-455a-afb5-bccf780700b0	2026-07-01	["Jessica","Luana"]	["Francine","Bete"]
31	c71b4d55-192a-455a-afb5-bccf780700b0	2026-07-02	["Jessica","Bete"]	["Francine","Luana"]
32	c71b4d55-192a-455a-afb5-bccf780700b0	2026-07-03	["Jessica","Francine"]	["Bete","Luana"]
33	c71b4d55-192a-455a-afb5-bccf780700b0	2026-07-04	["Jessica","Luana"]	["Bete","Francine"]
34	c71b4d55-192a-455a-afb5-bccf780700b0	2026-07-05	["Jessica","Bete"]	["Luana","Francine"]
35	c71b4d55-192a-455a-afb5-bccf780700b0	2026-07-06	["Jessica","Francine"]	["Luana","Bete"]
36	c71b4d55-192a-455a-afb5-bccf780700b0	2026-07-07	["Jessica","Luana"]	["Francine","Bete"]
\.


--
-- Data for Name: bath_schedules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bath_schedules (id, start_date, participants, days_off, created_at) FROM stdin;
6d94b400-2a94-4300-82df-b8238e9e0833	2026-06-13	["Jessica","Bete","Francine","Luana"]	["2026-06-21"]	2026-06-22T00:46:00.502Z
c71b4d55-192a-455a-afb5-bccf780700b0	2026-06-26	["Jessica","Bete","Francine","Luana"]	[]	2026-06-26T10:11:46.616Z
\.


--
-- Data for Name: order_schedule_days; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_schedule_days (id, order_id, date, day_off, participants) FROM stdin;
1	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-09	f	["Francine","Bete","Luana","Jessica"]
2	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-10	f	["Jessica","Francine","Bete","Luana"]
3	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-11	f	["Luana","Jessica","Francine","Bete"]
4	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-12	f	["Bete","Luana","Jessica","Francine"]
5	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-13	f	["Francine","Bete","Luana","Jessica"]
6	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-14	f	["Jessica","Francine","Bete","Luana"]
7	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-15	f	["Luana","Jessica","Francine","Bete"]
8	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-16	f	["Bete","Luana","Jessica","Francine"]
9	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-17	f	["Francine","Bete","Luana","Jessica"]
10	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-18	f	["Jessica","Francine","Bete","Luana"]
11	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-19	f	["Luana","Jessica","Francine","Bete"]
12	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-20	f	["Bete","Luana","Jessica","Francine"]
13	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-21	t	[]
14	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-22	f	["Francine","Bete","Luana","Jessica"]
15	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-23	f	["Jessica","Francine","Bete","Luana"]
16	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-24	f	["Luana","Jessica","Francine","Bete"]
17	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-25	f	["Bete","Luana","Jessica","Francine"]
18	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-26	f	["Francine","Bete","Luana","Jessica"]
19	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-27	f	["Jessica","Francine","Bete","Luana"]
20	b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-28	f	["Luana","Jessica","Francine","Bete"]
\.


--
-- Data for Name: order_schedules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_schedules (id, start_date, participants, days_off, created_at) FROM stdin;
b0388006-7563-4afb-9250-6a9a5e9f4f2b	2026-06-09	["Francine","Bete","Luana","Jessica"]	["2026-06-21"]	2026-06-20T14:00:07.415Z
\.


--
-- Data for Name: routine_schedule_weeks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.routine_schedule_weeks (id, routine_id, date, participants) FROM stdin;
1	3448fbc1-2c97-4486-ad04-0f05ed85f472	2026-06-15	["Francine","Luana","Jessica","Bete"]
2	3448fbc1-2c97-4486-ad04-0f05ed85f472	2026-06-22	["Luana","Jessica","Bete","Francine"]
3	3448fbc1-2c97-4486-ad04-0f05ed85f472	2026-06-29	["Jessica","Bete","Francine","Luana"]
4	3448fbc1-2c97-4486-ad04-0f05ed85f472	2026-07-06	["Bete","Francine","Luana","Jessica"]
\.


--
-- Data for Name: routine_schedules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.routine_schedules (id, start_date, participants, tasks, created_at) FROM stdin;
3448fbc1-2c97-4486-ad04-0f05ed85f472	2026-06-15	["Francine","Luana","Jessica","Bete"]	["Levar e buscar material no CME até as 11h e aos sábados, trocas de almotolias","Devolver sobras de medicação a cada final de turno","Lavanderia","Abrir o livro e registrar as intercorrências do plantão"]	2026-06-21T23:12:54.911Z
\.


--
-- Name: bath_schedule_days_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.bath_schedule_days_id_seq', 36, true);


--
-- Name: order_schedule_days_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_schedule_days_id_seq', 20, true);


--
-- Name: routine_schedule_weeks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.routine_schedule_weeks_id_seq', 4, true);


--
-- Name: bath_schedule_days bath_schedule_days_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bath_schedule_days
    ADD CONSTRAINT bath_schedule_days_pkey PRIMARY KEY (id);


--
-- Name: bath_schedules bath_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bath_schedules
    ADD CONSTRAINT bath_schedules_pkey PRIMARY KEY (id);


--
-- Name: order_schedule_days order_schedule_days_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_schedule_days
    ADD CONSTRAINT order_schedule_days_pkey PRIMARY KEY (id);


--
-- Name: order_schedules order_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_schedules
    ADD CONSTRAINT order_schedules_pkey PRIMARY KEY (id);


--
-- Name: routine_schedule_weeks routine_schedule_weeks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routine_schedule_weeks
    ADD CONSTRAINT routine_schedule_weeks_pkey PRIMARY KEY (id);


--
-- Name: routine_schedules routine_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routine_schedules
    ADD CONSTRAINT routine_schedules_pkey PRIMARY KEY (id);


--
-- Name: bath_schedules_start_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX bath_schedules_start_date_idx ON public.bath_schedules USING btree (start_date);


--
-- Name: order_schedules_start_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX order_schedules_start_date_idx ON public.order_schedules USING btree (start_date);


--
-- Name: routine_schedules_start_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX routine_schedules_start_date_idx ON public.routine_schedules USING btree (start_date);


--
-- Name: bath_schedule_days bath_schedule_days_bath_id_bath_schedules_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bath_schedule_days
    ADD CONSTRAINT bath_schedule_days_bath_id_bath_schedules_id_fk FOREIGN KEY (bath_id) REFERENCES public.bath_schedules(id) ON DELETE CASCADE;


--
-- Name: order_schedule_days order_schedule_days_order_id_order_schedules_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_schedule_days
    ADD CONSTRAINT order_schedule_days_order_id_order_schedules_id_fk FOREIGN KEY (order_id) REFERENCES public.order_schedules(id) ON DELETE CASCADE;


--
-- Name: routine_schedule_weeks routine_schedule_weeks_routine_id_routine_schedules_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.routine_schedule_weeks
    ADD CONSTRAINT routine_schedule_weeks_routine_id_routine_schedules_id_fk FOREIGN KEY (routine_id) REFERENCES public.routine_schedules(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict Ya1Tw2ouRHke2k2pSeajxI7uATsfBPanaTkrctoQwaTWKfSjB5XbW0aDEmDhnTF

