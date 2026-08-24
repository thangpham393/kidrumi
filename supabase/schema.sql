-- Kidrumi — lược đồ CSDL cho trang Nhiệm vụ
-- Chạy MỘT LẦN trong Supabase: Dashboard > SQL Editor > New query > dán & Run.
-- An toàn khi chạy lại (dùng "if not exists" / "drop policy if exists").

-- 1) Hồ sơ bé — mỗi tài khoản ba mẹ có thể có nhiều bé.
create table if not exists public.children (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  world      text not null default 'carrot',
  stars      integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists children_user_id_idx on public.children (user_id);

-- 2) Nhiệm vụ của bé — sao (stars) chính là độ khó (1..3).
create table if not exists public.tasks (
  id         uuid primary key default gen_random_uuid(),
  child_id   uuid not null references public.children (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  icon       text not null default '🌟',
  category   text,
  stars      integer not null default 1 check (stars between 1 and 3),
  sort       integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists tasks_child_id_idx on public.tasks (child_id);

-- 3) Lịch sử hoàn thành theo ngày — mỗi nhiệm vụ tick 1 lần / ngày.
create table if not exists public.task_completions (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references public.tasks (id) on delete cascade,
  child_id   uuid not null references public.children (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  done_on    date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  unique (task_id, done_on)
);

create index if not exists task_completions_child_day_idx
  on public.task_completions (child_id, done_on);

-- 4) Tiến độ Shadowing — mỗi bé, mỗi video giữ danh sách câu ĐÃ nghe.
--    heard = mảng chỉ số câu (0-based) trong transcript; total = tổng câu lúc lưu.
--    updated_at để sắp xếp tab "Đang học" (mới học lên đầu). Chỉ lưu khi đăng nhập.
create table if not exists public.shadowing_progress (
  id         uuid primary key default gen_random_uuid(),
  child_id   uuid not null references public.children (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  video_id   text not null,
  lang       text not null default 'en',
  heard      integer[] not null default '{}',
  total      integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (child_id, video_id)
);

create index if not exists shadowing_progress_child_idx
  on public.shadowing_progress (child_id, updated_at desc);

-- Tiến độ "Nghe & chọn" (lộ trình): mảng id các chặng ĐÃ hoàn thành, theo bé + ngôn ngữ.
-- Một dòng cho mỗi (child_id, lang); dùng để mở khoá chặng đồng bộ giữa các thiết bị.
create table if not exists public.listen_progress (
  id         uuid primary key default gen_random_uuid(),
  child_id   uuid not null references public.children (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  lang       text not null,
  done       text[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique (child_id, lang)
);

create index if not exists listen_progress_child_idx
  on public.listen_progress (child_id, updated_at desc);

-- Tiến độ "Bé học chữ Hán": mỗi bé giữ MỘT dòng, `steps` là JSON map chữ → mảng
-- các bước đã hoàn thành (vd {"上":["认","学"]}). Bước ∈ 认/学/练/写; đủ 4 bước = xong chữ.
-- Một dòng cho mỗi bé; dùng để đồng bộ tiến độ chữ Hán giữa các thiết bị.
create table if not exists public.hanzi_progress (
  child_id   uuid primary key references public.children (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  steps      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists hanzi_progress_user_idx
  on public.hanzi_progress (user_id);

-- 4a-bis) Tiến độ "Tập đánh vần" (Góc Tiếng Việt) — cùng dạng với hanzi_progress:
--     một dòng mỗi bé, cột `steps` là JSON map bài → mảng bước đã xong,
--     vd { "c2-b": ["lam-quen","bang"] }. Xem app/vietnamese/danh-van/progress.ts.
create table if not exists public.spell_progress (
  child_id   uuid primary key references public.children (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  steps      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists spell_progress_user_idx
  on public.spell_progress (user_id);

-- 4b) Nhật ký hoạt động theo ngày — "10 nhiệm vụ mỗi ngày" tự ghi nhận khi bé
--     làm hoạt động trên web (xem video, nghe & chọn, học chữ Hán, toán, gõ phím…).
--     Mỗi (bé, ngày, loại, đơn vị) chỉ ghi 1 lần → đếm số ĐƠN VỊ khác nhau để tính
--     tiến độ nhiệm vụ. `day` do client gửi theo GIỜ ĐỊA PHƯƠNG (reset lúc nửa đêm).
--       kind: 'shadow_en' | 'shadow_zh' | 'listen_en' | 'listen_zh'
--           | 'hanzi' | 'vietnamese' | 'math' | 'typing'
--       unit: id đơn vị (id video, id chặng, chữ Hán, key trò toán, bài gõ…)
create table if not exists public.activity_log (
  id         uuid primary key default gen_random_uuid(),
  child_id   uuid not null references public.children (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  day        date not null default (now() at time zone 'utc')::date,
  kind       text not null,
  unit       text not null default '',
  created_at timestamptz not null default now(),
  unique (child_id, day, kind, unit)
);

create index if not exists activity_log_child_day_idx
  on public.activity_log (child_id, day);

-- 4c) Thời gian sử dụng — "Góc ba mẹ" cần biết bé (cả nhà trên tài khoản) dùng
--     mỗi trò bao lâu mỗi ngày. Ghi theo TÀI KHOẢN (user_id) vì thời gian tính
--     chung cho cả nhà; child_id chỉ để tham khảo bé đang chọn lúc đó.
--       game    : key trò (xem lib/usage.ts), vd 'math_compare', 'en_listen'
--       seconds : tổng giây đã dùng trong ngày cho trò đó (cộng dồn)
--       sessions: số "lượt" mở trò trong ngày (cộng dồn)
--     `day` do client gửi theo GIỜ ĐỊA PHƯƠNG. Cộng dồn qua hàm bump_usage().
create table if not exists public.usage_log (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  child_id   uuid references public.children (id) on delete set null,
  day        date not null,
  game       text not null,
  seconds    integer not null default 0,
  sessions   integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, day, game)
);

create index if not exists usage_log_user_day_idx
  on public.usage_log (user_id, day);

-- Cộng dồn giây + lượt cho (tài khoản, ngày, trò). Chạy theo quyền người gọi
-- (security invoker) nên RLS bên dưới vẫn áp: chỉ ghi được dòng của chính mình.
create or replace function public.bump_usage(
  p_game text, p_day date, p_seconds int, p_sessions int, p_child uuid
) returns void
language sql
as $$
  insert into public.usage_log (user_id, child_id, day, game, seconds, sessions)
  values (auth.uid(), p_child, p_day, p_game, greatest(p_seconds, 0), greatest(p_sessions, 0))
  on conflict (user_id, day, game) do update
    set seconds    = public.usage_log.seconds + greatest(excluded.seconds, 0),
        sessions   = public.usage_log.sessions + greatest(excluded.sessions, 0),
        child_id   = coalesce(excluded.child_id, public.usage_log.child_id),
        updated_at = now();
$$;

grant execute on function public.bump_usage(text, date, int, int, uuid) to authenticated;

-- 5) Row Level Security — mỗi ba mẹ chỉ thấy & sửa dữ liệu của chính mình.
alter table public.children          enable row level security;
alter table public.tasks             enable row level security;
alter table public.task_completions  enable row level security;
alter table public.shadowing_progress enable row level security;
alter table public.listen_progress    enable row level security;
alter table public.hanzi_progress     enable row level security;
alter table public.spell_progress     enable row level security;
alter table public.activity_log       enable row level security;
alter table public.usage_log          enable row level security;

drop policy if exists children_own on public.children;
create policy children_own on public.children
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists tasks_own on public.tasks;
create policy tasks_own on public.tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists task_completions_own on public.task_completions;
create policy task_completions_own on public.task_completions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists shadowing_progress_own on public.shadowing_progress;
create policy shadowing_progress_own on public.shadowing_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists listen_progress_own on public.listen_progress;
create policy listen_progress_own on public.listen_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists hanzi_progress_own on public.hanzi_progress;
create policy hanzi_progress_own on public.hanzi_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists spell_progress_own on public.spell_progress;
create policy spell_progress_own on public.spell_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists activity_log_own on public.activity_log;
create policy activity_log_own on public.activity_log
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists usage_log_own on public.usage_log;
create policy usage_log_own on public.usage_log
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
