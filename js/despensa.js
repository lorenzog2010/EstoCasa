function renderHomeScreen() {
  const container = document.getElementById('main-content');
  const expiringItems = getExpiringItems(5);
  const missingCount = state.shoppingList.filter(i => !i.comprado).length;
  const recipeMatches = computeRecipeMatches();

  let displayItems = state.items.map(item => ({
    ...item,
    daysLeft: getDaysUntilExpiry(item.validade)
  }));

  if (state.selectedCategory !== 'Todos') {
    displayItems = displayItems.filter(i => i.categoria === state.selectedCategory);
  }

  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase();
    displayItems = displayItems.filter(i =>
      (i.nome && i.nome.toLowerCase().includes(q)) ||
      (i.categoria && i.categoria.toLowerCase().includes(q)) ||
      (i.subcategoria && i.subcategoria.toLowerCase().includes(q))
    );
  }

  displayItems.sort((a, b) => a.daysLeft - b.daysLeft);

  const categories = [
    { name: 'Todos', icon: 'layout-grid' },
    { name: 'Geladeira', icon: 'snowflake' },
    { name: 'Despensa', icon: 'archive' },
    { name: 'Freezer', icon: 'box' },
    { name: 'Fruteira', icon: 'apple' },
    { name: 'Limpeza', icon: 'sparkles' }
  ];

  container.innerHTML = `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-gradient-to-r from-[#092C22] via-[#0E2926] to-[#131B2E] border border-emerald-500/30 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div class="space-y-1.5">
          <h1 class="text-lg sm:text-2xl font-extrabold text-white">Olá, <span class="text-emerald-400">${state.user.name}</span> 👋</h1>
          <p class="text-xs sm:text-sm text-amber-300 font-medium flex items-center gap-2">
            <i data-lucide="clock" class="w-4 h-4 shrink-0"></i>
            <span>${expiringItems.length} ${expiringItems.length === 1 ? 'item vencendo' : 'itens vencendo'} esta semana!</span>
          </p>
        </div>
        <div class="flex items-center gap-2.5 shrink-0">
          <button onclick="toggleNotificationsModal(true)" class="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-bold transition-colors flex items-center gap-2">
            <i data-lucide="alert-circle" class="w-4 h-4"></i>
            <span>Ver itens</span>
          </button>
          <button onclick="openAddModal()" class="hidden sm:inline-flex px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors items-center gap-1.5 shadow-lg shadow-emerald-500/20">
            <i data-lucide="plus" class="w-4 h-4 stroke-[2.5]"></i>
            <span>Novo Produto</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-3 sm:gap-5">
        <button onclick="navigateTo('reports')" class="bg-[#131B2E] hover:bg-[#18223A] border border-slate-800/90 rounded-2xl p-3.5 sm:p-5 text-left transition-all">
          <p class="text-xs text-slate-400">Cadastrados</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-emerald-400 my-1">${state.items.length}</p>
          <p class="text-[11px] text-slate-500">no Supabase</p>
        </button>
        <button onclick="toggleNotificationsModal(true)" class="bg-[#131B2E] hover:bg-[#18223A] border border-slate-800/90 rounded-2xl p-3.5 sm:p-5 text-left transition-all">
          <p class="text-xs text-slate-400">Vencendo</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-amber-400 my-1">${expiringItems.length}</p>
          <p class="text-[11px] text-slate-500">em até 5 dias</p>
        </button>
        <button onclick="navigateTo('shopping')" class="bg-[#131B2E] hover:bg-[#18223A] border border-slate-800/90 rounded-2xl p-3.5 sm:p-5 text-left transition-all">
          <p class="text-xs text-slate-400">Em Falta</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-rose-400 my-1">${missingCount}</p>
          <p class="text-[11px] text-slate-500">na lista</p>
        </button>
      </div>

      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="relative flex-1 max-w-xl">
          <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2"></i>
          <input type="text" id="home-search-input" value="${state.searchQuery}" oninput="handleHomeSearch(this.value)" placeholder="Buscar no Supabase..." class="w-full bg-[#131B2E] border border-slate-800 rounded-2xl pl-11 pr-10 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
        </div>
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          ${categories.map(cat => {
            const active = state.selectedCategory === cat.name;
            return `<button onclick="selectCategoryFilter('${cat.name}')" class="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 shrink-0 ${active ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300' : 'bg-[#131B2E] border-slate-800 text-slate-300'}"><i data-lucide="${cat.icon}" class="w-3.5 h-3.5"></i><span>${cat.name}</span></button>`;
          }).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        ${displayItems.length === 0 ? `<div class="col-span-full bg-[#131B2E] border border-slate-800 rounded-3xl p-8 text-center"><p class="text-sm text-slate-400">Nenhum produto cadastrado na sua conta.</p></div>` : displayItems.map(item => {
          const badge = getExpiryBadgeInfo(item.daysLeft, item.validade);
          return `
            <div class="bg-[#131B2E] border border-slate-800/90 border-l-4 ${badge.borderClass} rounded-2xl p-4 flex flex-col justify-between gap-3">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-11 h-11 rounded-xl bg-slate-800/90 flex items-center justify-center text-xl shrink-0">📦</div>
                  <div class="min-w-0">
                    <h3 class="text-sm font-bold text-white truncate">${item.nome}</h3>
                    <p class="text-xs text-slate-400">${item.categoria} • ${item.subcategoria || 'Geral'}</p>
                  </div>
                </div>
                <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${badge.badgeClass}">${badge.text}</span>
              </div>
              <div class="flex items-center justify-between pt-2.5 border-t border-slate-800/80">
                <div class="flex items-center gap-2">
                  <button onclick="updateItemQuantity(${item.id}, ${item.quantidade - 1})" class="w-7 h-7 rounded-lg bg-[#0B111E] border border-slate-700 text-slate-300 flex items-center justify-center">-</button>
                  <span class="text-xs font-bold text-white min-w-[45px] text-center">${item.quantidade} ${item.unidade}</span>
                  <button onclick="updateItemQuantity(${item.id}, ${item.quantidade + 1})" class="w-7 h-7 rounded-lg bg-[#0B111E] border border-slate-700 text-slate-300 flex items-center justify-center">+</button>
                </div>
                <div class="flex items-center gap-1.5">
                  <button onclick="openEditModal('${item.id}')" class="p-1.5 rounded-lg bg-slate-800 text-slate-300"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                  <button onclick="deleteProduct('${item.id}')" class="p-1.5 rounded-lg bg-slate-800 text-rose-400"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="pt-2">
        <h2 class="text-xs sm:text-sm font-bold tracking-wider text-slate-200 mb-3.5">SUGESTÕES DE RECEITAS</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${computeRecipeMatches().slice(0, 3).map(rec => `
            <div onclick="openRecipeModal('${rec.id}')" class="bg-[#131B2E] border border-slate-800 rounded-2xl p-4 cursor-pointer hover:bg-[#18223A]">
              <div class="flex items-center justify-between mb-2">
                <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">${rec.percentage}% compatível</span>
                <span class="text-2xl">${rec.emoji}</span>
              </div>
              <h3 class="text-base font-bold text-white">${rec.title}</h3>
              <p class="text-xs text-slate-400 mt-1">Tempo: ${rec.time}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();
}

async function updateItemQuantity(id, newQty) {
  if (newQty <= 0) {
    await deleteProduct(id);
    return;
  }
  const { error } = await supabaseClient.from('despensa').update({ quantidade: newQty }).eq('id', id);
  if (error) showToast('Erro ao atualizar quantidade', 'error');
  else carregarDadosDoBanco();
}

async function deleteProduct(id) {
  const { error } = await supabaseClient.from('despensa').delete().eq('id', id);
  if (error) showToast('Erro ao excluir item', 'error');
  else {
    showToast('Item removido com sucesso!', 'warning');
    carregarDadosDoBanco();
  }
}

function handleHomeSearch(val) {
  state.searchQuery = val;
  renderHomeScreen();
}

function selectCategoryFilter(cat) {
  state.selectedCategory = cat;
  renderHomeScreen();
}

function openAddModal() {
  document.getElementById('modal-product-title').textContent = 'Novo Alimento';
  document.getElementById('prod-id').value = '';
  document.getElementById('prod-name').value = '';
  document.getElementById('prod-expiry').value = getRelativeDateISO(7);
  document.getElementById('modal-product').classList.remove('hidden');
}

function openEditModal(id) {
  const item = state.items.find(i => i.id == id);
  if (!item) return;
  document.getElementById('modal-product-title').textContent = 'Editar Alimento';
  document.getElementById('prod-id').value = item.id;
  document.getElementById('prod-name').value = item.nome;
  document.getElementById('prod-location').value = item.categoria || 'Geladeira';
  document.getElementById('prod-subcat').value = item.subcategoria || '';
  document.getElementById('prod-qty').value = item.quantidade;
  document.getElementById('prod-unit').value = item.unidade || 'unid';
  document.getElementById('prod-expiry').value = item.validade;
  document.getElementById('modal-product').classList.remove('hidden');
}

function closeAddModal() {
  document.getElementById('modal-product').classList.add('hidden');
}

async function handleSaveProduct(e) {
  e.preventDefault();
  const id = document.getElementById('prod-id').value;
  const nome = document.getElementById('prod-name').value.trim();
  const categoria = document.getElementById('prod-location').value;
  const subcategoria = document.getElementById('prod-subcat').value.trim() || 'Geral';
  const quantidade = parseFloat(document.getElementById('prod-qty').value) || 1;
  const unidade = document.getElementById('prod-unit').value;
  const validade = document.getElementById('prod-expiry').value;

  if (id) {
    const { error } = await supabaseClient.from('despensa').update({ nome, categoria, subcategoria, quantidade, unidade, validade }).eq('id', id);
    if (error) showToast('Erro ao atualizar', 'error');
    else showToast('Produto atualizado no Supabase!');
  } else {
    const { error } = await supabaseClient.from('despensa').insert([{ nome, categoria, subcategoria, quantidade, unidade, validade, user_id: state.user.id }]);
    if (error) showToast('Erro ao salvar', 'error');
    else showToast('Produto cadastrado com sucesso!');
  }

  closeAddModal();
  carregarDadosDoBanco();
}
