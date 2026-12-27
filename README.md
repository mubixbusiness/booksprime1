# KitobPrime — GitHub Pages + Supabase

## 1. Supabase
1. Дар supabase.com лоиҳаи нав созед.
2. **SQL Editor** → тамоми `supabase.sql`-ро гузоред → **Run**.
3. **Authentication → Users → Add user → Create new user**: email ва пароли қавӣ, "Auto Confirm User"-ро фаъол кунед.
4. Дар SQL Editor (email-и худро нависед):
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'EMAIL-И-ШУМО' on conflict do nothing;
   ```
5. **Authentication → Sign In / Providers**: "Allow new users to sign up"-ро хомӯш кунед.
6. **Project Settings → API** (ё тугмаи Connect): `Project URL` ва калиди `anon` / `publishable`-ро ба `config.js` гузоред.

⚠️ Калиди `service_role` ё `secret`-ро ҳеҷ гоҳ ба ягон файли сайт нагузоред.

## 2. GitHub Pages
1. Дар github.com репозиторийи **Public** созед.
2. **Add file → Uploading an existing file**: ҳамаи файлҳои дохили ZIP ва папкаи `vendor`-ро бор кунед → **Commit changes**.
   `index.html` бояд дар решаи репозиторий бошад.
3. **Settings → Pages**: Source = *Deploy from a branch*, Branch = `main`, `/ (root)` → **Save**.
4. Пас аз чанд дақиқа: `https://НОМИ-ШУМО.github.io/НОМИ-РЕПО/`
   Админ: ҳамон суроға + `admin.html`

## 3. Домени kitobprime.ru (ихтиёрӣ)
1. **Settings → Pages → Custom domain**: `kitobprime.ru` → Save.
2. Дар DNS-и домен чор сабти **A** барои `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`;
   ва **CNAME** `www` → `НОМИ-ШУМО.github.io`.
3. Баъди тайёр шудани DNS "Enforce HTTPS"-ро фаъол кунед.

## Қайдҳо
- Фармоишҳо дар админ → 🧾 Фармоишҳо сабт мешаванд (вақте муштарӣ WhatsApp-ро пахш мекунад).
- Китобҳое, ки дар намоиш ё версияи PHP илова шудаанд, худ ба худ намегузаранд. Онҳоро аз нав илова кунед.
