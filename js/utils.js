function getRelativeDateISO(daysOffset) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysOffset);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDaysUntilExpiry(isoDateStr) {
  if (!isoDateStr) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = isoDateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

function formatDateBR(isoDateStr) {
  if (!isoDateStr) return '--/--/----';
  const [y, m, d] = isoDateStr.split('-');
  return `${d}/${m}/${y}`;
}

function getExpiryBadgeInfo(days, isoDateStr) {
  if (days < 0) {
    return { text: `Venceu há ${Math.abs(days)}d`, badgeClass: 'bg-rose-500/20 text-rose-400 border border-rose-500/40', borderClass: 'border-l-rose-500', textClass: 'text-rose-400' };
  } else if (days === 0) {
    return { text: 'Vence Hoje', badgeClass: 'bg-rose-500/20 text-rose-400 border border-rose-500/40', borderClass: 'border-l-rose-500', textClass: 'text-rose-400' };
  } else if (days === 1) {
    return { text: 'Vence Amanhã', badgeClass: 'bg-orange-500/20 text-orange-300 border border-orange-500/40', borderClass: 'border-l-orange-500', textClass: 'text-orange-400' };
  } else if (days <= 5) {
    return { text: `Em ${days} dias`, badgeClass: 'bg-amber-500/20 text-amber-300 border border-amber-500/40', borderClass: 'border-l-amber-400', textClass: 'text-amber-400' };
  } else {
    return { text: formatDateBR(isoDateStr), badgeClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30', borderClass: 'border-l-emerald-500', textClass: 'text-emerald-400' };
  }
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const styles = type === 'success' ? 'bg-[#0D2B22] border-emerald-500/50 text-emerald-200' : type === 'warning' ? 'bg-[#2B210E] border-amber-500/50 text-amber-200' : 'bg-[#2B1219] border-rose-500/50 text-rose-200';
  const icon = type === 'success' ? 'check-circle-2' : type === 'warning' ? 'alert-triangle' : 'info';

  toast.className = `${styles} border px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold animate-fade-in backdrop-blur-md`;
  toast.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4 shrink-0"></i><span class="flex-1">${message}</span>`;
  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-6px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, 2800);
}

function computeRecipeMatches() {
  return RECIPES_DB.map(recipe => {
    const matched = [];
    const missing = [];

    recipe.ingredients.forEach(ing => {
      // Transforma o ingrediente da receita em um array de palavras minúsculas (ex: ["ovos", "brancos"])
      const palavrasIngrediente = ing.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z\s]/g, "")
        .split(/\s+/)
        .filter(p => p.length > 2); // Ignora palavras muito curtas (de, da, com, etc.)

      // Verifica se PELO MENOS UMA palavra do ingrediente bate com algum item da despensa
      const found = state.items.some(item => {
        const nomeItem = (item.nome || "").toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z\s]/g, "");

        const palavrasItem = nomeItem.split(/\s+/).filter(p => p.length > 2);

        // Compara se alguma palavra da despensa é igual ou está contida numa palavra do ingrediente
        return palavrasIngrediente.some(pIng => 
          palavrasItem.some(pItem => pIng.includes(pItem) || pItem.includes(pIng))
        );
      });

      if (found) {
        matched.push(ing);
      } else {
        missing.push(ing);
      }
    });

    const percentage = Math.round((matched.length / recipe.ingredients.length) * 100);
    return { ...recipe, matched, missing, percentage };
  }).sort((a, b) => b.percentage - a.percentage);
}

function getExpiringItems(maxDays = 5) {
  return state.items
    .map(item => ({ ...item, daysLeft: getDaysUntilExpiry(item.validade) }))
    .filter(item => item.daysLeft <= maxDays)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}
