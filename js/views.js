function renderReportsScreen() {
  const container = document.getElementById('main-content');
  container.innerHTML = `
    <div class="space-y-6 animate-fade-in">
      <h1 class="text-xl sm:text-2xl font-extrabold text-white">Relatórios & Estoque 📊</h1>
      <div class="bg-[#131B2E] border border-slate-800 rounded-2xl p-6">
        <p class="text-sm text-slate-300">Total de produtos cadastrados na sua conta do Supabase: <strong class="text-emerald-400">${state.items.length}</strong></p>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function renderRecipesScreen() {
  const container = document.getElementById('main-content');
  const recipes = computeRecipeMatches();
  container.innerHTML = `
    <div class="space-y-6 animate-fade-in">
      <h1 class="text-xl sm:text-2xl font-extrabold text-white">Sugestões de Receitas 👨‍🍳</h1>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${recipes.map(rec => `
          <div onclick="openRecipeModal('${rec.id}')" class="bg-[#131B2E] border border-slate-800 rounded-2xl p-5 cursor-pointer hover:bg-[#18223A] transition-colors">
            <h3 class="text-base font-bold text-white">${rec.emoji} ${rec.title}</h3>
            <p class="text-xs text-emerald-400 mt-1">Compatibilidade: ${rec.percentage}% • Tempo: ${rec.time}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  lucide.createIcons();
}

function openRecipeModal(id) {
  const recipes = computeRecipeMatches();
  const rec = recipes.find(r => r.id === id);
  if (!rec) return;

  const modal = document.getElementById('modal-recipe');
  const content = document.getElementById('modal-recipe-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
      <div class="flex items-center gap-3">
        <span class="text-3xl">${rec.emoji}</span>
        <div>
          <h3 class="text-lg font-extrabold text-white">${rec.title}</h3>
          <p class="text-xs text-emerald-400 font-semibold">${rec.percentage}% compatível • ${rec.time} • Dificuldade: ${rec.difficulty}</p>
        </div>
      </div>
      <button onclick="closeRecipeModal()" class="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white">
        <i data-lucide="x" class="w-4 h-4"></i>
      </button>
    </div>

    <div class="py-4 space-y-4">
      <div>
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Ingredientes Necessários</h4>
        <ul class="space-y-1.5">
          ${rec.ingredients.map(ing => {
            const hasIt = rec.matched.includes(ing);
            return `
              <li class="flex items-center gap-2 text-xs ${hasIt ? 'text-emerald-300' : 'text-rose-300'}">
                <i data-lucide="${hasIt ? 'check-circle-2' : 'x-circle'}" class="w-4 h-4 shrink-0"></i>
                <span>${ing} ${hasIt ? '(Você tem)' : '(Em falta)'}</span>
              </li>
            `;
          }).join('')}
        </ul>
      </div>

      <div>
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Modo de Preparo</h4>
        <ol class="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-300">
          ${rec.steps.map(step => `<li class="leading-relaxed">${step}</li>`).join('')}
        </ol>
      </div>
    </div>

    <button onclick="closeRecipeModal()" class="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors">Fechar Receita</button>
  `;

  modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeRecipeModal() {
  document.getElementById('modal-recipe').classList.add('hidden');
}

function toggleNotificationsModal(show) {
  const modal = document.getElementById('modal-notifications');
  if (!show) {
    modal.classList.add('hidden');
    return;
  }
  const expiring = getExpiringItems(5);
  const list = document.getElementById('notifications-list');
  list.innerHTML = expiring.length === 0 ? '<p class="text-xs text-slate-400 text-center py-6">Nenhum produto vencendo!</p>' : expiring.map(i => `<div class="bg-[#0B111E] border border-slate-800 rounded-xl p-3 flex justify-between items-center"><span class="text-xs font-bold text-white">${i.nome}</span><span class="text-xs text-amber-400">Vence em ${i.daysLeft}d</span></div>`).join('');
  modal.classList.remove('hidden');
  lucide.createIcons();
}
