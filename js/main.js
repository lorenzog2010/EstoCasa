function navigateTo(tab) {
  state.currentTab = tab;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderApp();
}

function updateBadges() {
  const missingCount = state.shoppingList.filter(i => !i.comprado).length;
  const badge = document.getElementById('sidebar-shopping-badge');
  const mobileBadge = document.getElementById('mobile-shopping-badge');
  
  if (badge) {
    if (missingCount > 0) {
      badge.textContent = missingCount;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
  if (mobileBadge) {
    if (missingCount > 0) {
      mobileBadge.textContent = missingCount;
      mobileBadge.classList.remove('hidden');
    } else {
      mobileBadge.classList.add('hidden');
    }
  }
}

function renderApp() {
  if (!state.user) {
    renderAuthScreen();
    return;
  }

  document.getElementById('auth-view').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');

  document.getElementById('sidebar-user-name').textContent = state.user.name;
  document.getElementById('sidebar-user-email').textContent = state.user.email;
  document.getElementById('sidebar-user-avatar').textContent = state.user.name.slice(0, 2).toUpperCase();

  updateBadges();

  if (state.currentTab === 'home') renderHomeScreen();
  else if (state.currentTab === 'shopping') renderShoppingScreen();
  else if (state.currentTab === 'reports') renderReportsScreen();
  else if (state.currentTab === 'recipes') renderRecipesScreen();
}

window.addEventListener('DOMContentLoaded', () => {
  carregarDadosDoBanco();
});
