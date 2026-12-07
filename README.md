# Personal Dashboard

Dashboard personale responsive per monitorare routine, obiettivi, scuola, sport, competenze e andamento nel tempo.

## Funzioni
- Account personale con registrazione e accesso tramite email e password.
- Sincronizzazione cloud tra dispositivi tramite Supabase.
- Routine quotidiana con 12 categorie, registrazioni e storico.
- Obiettivi con avanzamento modificabile.
- Registro voti e medie per materia.
- Registro allenamenti, tornei e percentuale di vittorie.
- Progetti, corsi e certificazioni con avanzamento.
- Grafici e statistiche basati sui dati registrati.
- Interfaccia responsive per desktop, tablet e smartphone.

## Stack e costi
- React, TypeScript e Vite.
- Supabase Auth e Postgres con Row Level Security.
- GitHub Pages per la pubblicazione.
- Nessuna API AI o servizio a pagamento richiesto per le funzioni attuali.

## Primo accesso
1. Apri la [Personal Dashboard](https://leomoli1.github.io/personal-dashboard/).
2. Seleziona **Crea account** e usa la tua email.
3. Se Supabase richiede la conferma, apri il messaggio email e conferma l'indirizzo.
4. Torna alla dashboard e accedi con lo stesso account su ogni dispositivo.

Se il link di conferma non torna alla dashboard, aggiungi `https://leomoli1.github.io/personal-dashboard/**` tra gli URL consentiti in Supabase Authentication → URL Configuration.

## Dati e sicurezza
- Ogni account può leggere e modificare esclusivamente la propria riga nella tabella `dashboard_user_state`.
- La tabella usa Row Level Security e non contiene chiavi privilegiate.
- Il client usa esclusivamente la chiave publishable, destinata all'uso pubblico nel frontend.
- I dati vengono mantenuti anche in localStorage come copia locale; il cloud è la fonte condivisa tra dispositivi.
- Il database usa una tabella separata per questa dashboard e non modifica le tabelle degli altri progetti presenti in Supabase.

## Sviluppo locale
```bash
npm install
npm run dev
``

Per compilare:
```bash
npm run build
``
