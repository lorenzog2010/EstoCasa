function renderShoppingScreen() {
  const container = document.getElementById('main-content');
  const pending = state.shoppingList.filter(i => !i.comprado);

  container.innerHTML = `
    <div class="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 class="text-xl sm:text-2xl font-extrabold text-white">Lista de Compras 🛒</h1>
      
      <form onsubmit="handleAddShoppingItem(event)" class="bg-[#131B2E] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
        <h3 class="text-sm font-bold text-white flex items-center gap-2">
          <i data-lucide="plus-circle" class="w-4 h-4 text-emerald-400"></i> Adicionar Item com Especificações
        </h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" id="shop-name" required placeholder="Nome do produto (ex: Leite UHT)" class="bg-[#0B111E] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
          <select id="shop-category" class="bg-[#0B111E] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500">
            <option value="Geladeira">❄️ Geladeira</option>
            <option value="Despensa">🥫 Despensa</option>
            <option value="Freezer">🧊 Freezer</option>
            <option value="Fruteira">🍌 Fruteira</option>
            <option value="Limpeza">🧹 Limpeza</option>
          </select>
        </div>
        <div class="grid grid-cols-3 gap-3">
          <input type="number" id="shop-qty" step="0.1" min="0.1" value="1" required placeholder="Qtd" class="bg-[#0B111E] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
          <select id="shop-unit" class="bg-[#0B111E] border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500">
            <option value="unid">unid</option>
            <option value="pct">pct</option>
            <option value="cx">cx</option>
            <option value="kg">kg</option>
            <option value="L">L</option>
            <option value="g">g</option>
          </select>
          <input type="date" id="shop-expiry" required class="bg-[#0B111E] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 [color-scheme:dark]" />
        </div>
        <button type="submit" class="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all">Adicionar à Lista</button>
      </form>

      <div class="space-y-2.5">
        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">Itens Pendentes</h3>
        ${pending.length === 0 ? '<p class="text-xs text-slate-400 text-center py-6">Sua lista de compras está vazia!</p>' : pending.map(item => `
          <div class="bg-[#131B2E] border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 cursor-pointer min-w-0" onclick='toggleComprado("${item.id}", ${JSON.stringify(item)})'>
              <input type="checkbox" class="w-4 h-4 rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 cursor-pointer shrink-0" />
              <div class="min-w-0">
                <p class="text-sm font-bold text-white truncate">${item.nome}</p>
                <p class="text-xs text-slate-400">${item.categoria} • ${item.quantidade || 1} ${item.unidade || 'unid'} • Validade: ${formatDateBR(item.validade)}</p>
              </div>
            </div>
            <button onclick="deleteShoppingItem('${item.id}')" class="p-2 rounded-xl bg-slate-800 text-rose-400 hover:bg-rose-500/20 shrink-0">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  const expiryInput = document.getElementById('shop-expiry');
  if (expiryInput) expiryInput.value = getRelativeDateISO(7);
  lucide.createIcons();
}

async function handleAddShoppingItem(e) {
  e.preventDefault();
  const nome = document.getElementById('shop-name').value.trim();
  const categoria = document.getElementById('shop-category').value;
  const quantidade = parseFloat(document.getElementById('shop-qty').value) || 1;
  const unidade = document.getElementById('shop-unit').value;
  const validade = document.getElementById('shop-expiry').value;

  const { error } = await supabaseClient.from('lista_compras').insert([{ 
    nome, 
    quantidade, 
    unidade,
    categoria,
    subcategoria: 'Geral',
    validade,
    comprado: false, 
    user_id: state.user.id 
  }]);

  if (error) {
    showToast('Erro ao adicionar à lista', 'error');
  } else {
    showToast('Item adicionado à lista de compras!');
    carregarDadosDoBanco();
  }
}

async function toggleComprado(id, item) {
  const { error: despError } = await supabaseClient.from('despensa').insert([{
    nome: item.nome,
    categoria: item.categoria || 'Despensa',
    subcategoria: item.subcategoria || 'Geral',
    quantidade: item.quantidade || 1,
    unidade: item.unidade || 'unid',
    validade: item.validade || getRelativeDateISO(7),
    user_id: state.user.id
  }]);

  if (despError) {
    showToast('Erro ao mover item para a despensa', 'error');
    return;
  }

  const { error: delError } = await supabaseClient
    .from('lista_compras')
    .delete()
    .eq('id', id);

  if (delError) {
    showToast('Erro ao atualizar lista de compras', 'error');
  } else {
    showToast(`"${item.nome}" foi comprado e adicionado à sua despensa!`, 'success');
    carregarDadosDoBanco();
  }
}

async function deleteShoppingItem(id) {
  const { error } = await supabaseClient.from('lista_compras').delete().eq('id', id);
  if (error) {
    showToast('Erro ao remover item da lista', 'error');
  } else {
    showToast('Item removido com sucesso!', 'warning');
    carregarDadosDoBanco();
  }
}
