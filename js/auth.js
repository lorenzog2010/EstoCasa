async function carregarDadosDoBanco() {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
      state.user = null;
      renderApp();
      return;
    }

    state.user = {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.nome || user.email.split('@')[0]
    };

    const { data: despensaData, error: despError } = await supabaseClient
      .from('despensa')
      .select('*')
      .order('validade', { ascending: true });

    if (despError) console.error('Erro despensa:', despError);
    state.items = despensaData || [];

    const { data: listaData, error: listError } = await supabaseClient
      .from('lista_compras')
      .select('*')
      .order('id', { ascending: false });

    if (listError) console.error('Erro lista:', listError);
    state.shoppingList = listaData || [];

    renderApp();
  } catch (err) {
    console.error('Falha ao conectar com Supabase:', err);
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    showToast('E-mail ou senha inválidos: ' + error.message, 'error');
    return;
  }
  showToast('Login realizado com sucesso!');
  carregarDadosDoBanco();
}

async function handleRegister(e) {
  e.preventDefault();
  const nome = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-pass').value;
  const confirmPass = document.getElementById('reg-pass-confirm').value;

  if (password !== confirmPass) {
    showToast('As senhas não coincidem!', 'error');
    return;
  }

  const { error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { data: { nome } }
  });

  if (error) {
    showToast('Erro ao cadastrar: ' + error.message, 'error');
    return;
  }
  showToast('Conta criada com sucesso!');
  carregarDadosDoBanco();
}

async function handleLogout() {
  await supabaseClient.auth.signOut();
  state.user = null;
  state.items = [];
  state.shoppingList = [];
  renderApp();
  showToast('Sessão encerrada.');
}

function renderAuthScreen() {
  document.getElementById('auth-view').classList.remove('hidden');
  document.getElementById('app-shell').classList.add('hidden');
  const container = document.getElementById('auth-form-container');

  if (state.authView === 'login') {
    container.innerHTML = `
      <div class="lg:hidden flex flex-col items-center text-center mb-8">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/25 mb-3">
          <i data-lucide="home" class="w-7 h-7 text-white stroke-[2.2]"></i>
        </div>
        <h1 class="text-2xl font-extrabold text-white">EstoCasa</h1>
        <p class="text-xs font-medium text-emerald-400 mt-1">Sua despensa sob controle na nuvem</p>
      </div>
      <div class="bg-[#131B2E] border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <h2 class="text-2xl font-extrabold text-white">Entrar na sua conta</h2>
        <p class="text-xs sm:text-sm text-slate-400 mt-1 mb-6">Digite suas credenciais do Supabase</p>
        <form onsubmit="handleLogin(event)" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1.5">E-mail</label>
            <div class="relative">
              <i data-lucide="mail" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
              <input type="email" id="login-email" required placeholder="seu@email.com" class="w-full bg-[#0B111E] border border-slate-700/80 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1.5">Senha</label>
            <div class="relative">
              <i data-lucide="lock" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
              <input type="password" id="login-password" required placeholder="••••••••" class="w-full bg-[#0B111E] border border-slate-700/80 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
            </div>
          </div>
          <button type="submit" class="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all">
            <span>Entrar</span>
            <i data-lucide="arrow-right" class="w-4 h-4 stroke-[2.5]"></i>
          </button>
        </form>
        <div class="text-center mt-6 pt-5 border-t border-slate-800/80">
          <p class="text-xs text-slate-400">Não tem uma conta? <button onclick="switchAuthView('register')" class="text-emerald-400 font-bold hover:underline ml-1">Cadastre-se</button></p>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="bg-[#131B2E] border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <h2 class="text-2xl font-extrabold text-white">Criar sua conta</h2>
        <p class="text-xs sm:text-sm text-slate-400 mt-1 mb-5">Preencha seus dados para salvar na nuvem</p>
        <form onsubmit="handleRegister(event)" class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Nome Completo</label>
            <div class="relative">
              <i data-lucide="user" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
              <input type="text" id="reg-name" required placeholder="Ex: Maria Silva" class="w-full bg-[#0B111E] border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">E-mail</label>
            <div class="relative">
              <i data-lucide="mail" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
              <input type="email" id="reg-email" required placeholder="seu@email.com" class="w-full bg-[#0B111E] border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Senha</label>
              <input type="password" id="reg-pass" required placeholder="••••••••" class="w-full bg-[#0B111E] border border-slate-700/80 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Confirmar Senha</label>
              <input type="password" id="reg-pass-confirm" required placeholder="••••••••" class="w-full bg-[#0B111E] border border-slate-700/80 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
            </div>
          </div>
          <button type="submit" class="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all">
            <span>Cadastrar</span>
            <i data-lucide="arrow-right" class="w-4 h-4 stroke-[2.5]"></i>
          </button>
        </form>
        <div class="text-center mt-5 pt-4 border-t border-slate-800/80">
          <p class="text-xs text-slate-400">Já tem uma conta? <button onclick="switchAuthView('login')" class="text-emerald-400 font-bold hover:underline ml-1">Entrar</button></p>
        </div>
      </div>
    `;
  }
  lucide.createIcons();
}

function switchAuthView(view) {
  state.authView = view;
  renderAuthScreen();
}
