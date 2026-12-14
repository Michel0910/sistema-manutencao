import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from "./firebase.js";
import { api } from "./api.js";

// Guarda listas em memória para facilitar a edição nos formulários
let cache = { categories: [], locations: [], technicians: [], equipments: [] };

// ==========================================
// 1. AUTENTICAÇÃO (FIREBASE)
// ==========================================
const loginScreen = document.getElementById('login-screen');
const appScreen = document.getElementById('app-screen');
const feedback = document.getElementById('login-feedback');

onAuthStateChanged(auth, (user) => {
  if (user) {
    loginScreen.style.display = 'none';
    appScreen.style.display = 'block';
    document.getElementById('logged-user-email').textContent = user.email;
    loadAllData();
  } else {
    loginScreen.style.display = 'flex';
    appScreen.style.display = 'none';
  }
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  feedback.textContent = 'Validando acesso...';
  try {
    await signInWithEmailAndPassword(auth, email, password);
    feedback.textContent = '';
  } catch (err) {
    feedback.textContent = 'E-mail ou senha inválidos.';
  }
});

document.getElementById('btn-register').addEventListener('click', async () => {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  if (!email || password.length < 6) {
    feedback.textContent = 'Informe um e-mail válido e senha com pelo menos 6 caracteres.';
    return;
  }
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    feedback.textContent = '';
  } catch (err) {
    feedback.textContent = 'Não foi possível criar a conta (verifique se o e-mail já existe).';
  }
});

document.getElementById('btn-reset').addEventListener('click', async () => {
  const email = document.getElementById('login-email').value.trim();
  if (!email) {
    feedback.textContent = 'Digite seu e-mail acima para recuperar a senha.';
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    feedback.textContent = 'E-mail de redefinição enviado!';
  } catch (err) {
    feedback.textContent = 'Erro ao enviar e-mail de recuperação.';
  }
});

document.getElementById('btn-logout').addEventListener('click', () => signOut(auth));

// ==========================================
// 2. NAVEGAÇÃO ENTRE ABAS E VIACEP
// ==========================================
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    loadAllData();
  });
});

document.getElementById('loc-cep').addEventListener('blur', async (e) => {
  const cep = e.target.value.replace(/\D/g, '');
  if (cep.length !== 8) return;
  try {
    const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await res.json();
    if (!data.erro) {
      document.getElementById('loc-street').value = data.logradouro || '';
      document.getElementById('loc-district').value = data.bairro || '';
      document.getElementById('loc-city').value = data.localidade || '';
      document.getElementById('loc-state').value = data.uf || '';
    }
  } catch (err) {
    console.error('Erro ViaCEP:', err);
  }
});

// ==========================================
// 3. CARREGAMENTO GERAL DOS DADOS
// ==========================================
async function loadAllData() {
  if (!auth.currentUser) return;
  try {
    const [stats, categories, locations, technicians, equipments, workOrders, users] = await Promise.all([
      api.getDashboard(),
      api.getCategories(),
      api.getLocations(),
      api.getTechnicians(),
      api.getEquipments(document.getElementById('search-equipment').value),
      api.getWorkOrders(),
      api.getUsers(),
    ]);

    cache = { categories, locations, technicians, equipments };

    // Dashboard
    document.getElementById('stat-ativos').textContent = stats.ativos;
    document.getElementById('stat-manutencao').textContent = stats.emManutencao;
    document.getElementById('stat-preventivas').textContent = stats.preventivas;

    // Categorias
    const listCat = document.getElementById('list-categories');
    const selCat = document.getElementById('eq-category');
    listCat.innerHTML = '';
    selCat.innerHTML = '<option value="">Selecione a Categoria...</option>';
    categories.forEach((c) => {
      listCat.innerHTML += `
        <li>
          <span>${c.name}</span>
          <div>
            <button class="btn-edit" onclick="editCategory('${c.id}')">Editar</button>
            <button class="btn-danger" onclick="removeCategory('${c.id}')">Excluir</button>
          </div>
        </li>`;
      selCat.innerHTML += `<option value="${c.id}">${c.name}</option>`;
    });

    // Locais
    const listLoc = document.getElementById('list-locations');
    const selLoc = document.getElementById('eq-location');
    listLoc.innerHTML = '';
    selLoc.innerHTML = '<option value="">Selecione o Local...</option>';
    locations.forEach((l) => {
      listLoc.innerHTML += `
        <li>
          <span><strong>${l.name}</strong> — ${l.street}, ${l.number} (${l.city}/${l.state})</span>
          <div>
            <button class="btn-edit" onclick="editLocation('${l.id}')">Editar</button>
            <button class="btn-danger" onclick="removeLocation('${l.id}')">Excluir</button>
          </div>
        </li>`;
      selLoc.innerHTML += `<option value="${l.id}">${l.name} (${l.city})</option>`;
    });

    // Técnicos
    const listTech = document.getElementById('list-technicians');
    const selTech = document.getElementById('wo-technician');
    listTech.innerHTML = '';
    selTech.innerHTML = '<option value="">Selecione o Técnico...</option>';
    technicians.forEach((t) => {
      listTech.innerHTML += `
        <li>
          <span><strong>${t.name}</strong> (${t.specialty})</span>
          <div>
            <button class="btn-edit" onclick="editTechnician('${t.id}')">Editar</button>
            <button class="btn-danger" onclick="removeTechnician('${t.id}')">Excluir</button>
          </div>
        </li>`;
      selTech.innerHTML += `<option value="${t.id}">${t.name} - ${t.specialty}</option>`;
    });

    // Equipamentos
    const tbodyEq = document.getElementById('table-equipments');
    const selEq = document.getElementById('wo-equipment');
    tbodyEq.innerHTML = '';
    selEq.innerHTML = '<option value="">Selecione o Equipamento...</option>';
    equipments.forEach((eq) => {
      const thumb = eq.photoUrl
        ? `<img src="${eq.photoUrl}" alt="Foto" style="width:42px;height:42px;object-fit:cover;border-radius:4px;">`
        : '—';
      tbodyEq.innerHTML += `
        <tr>
          <td>${thumb}</td>
          <td><strong>${eq.patrimony}</strong></td>
          <td>${eq.name}</td>
          <td>${eq.category?.name || '-'}</td>
          <td>${eq.location?.name || '-'}</td>
          <td><span class="badge badge-${eq.status}">${eq.status}</span></td>
          <td>
            <button class="btn-edit" onclick="editEquipment('${eq.id}')">Editar</button>
            <button class="btn-danger" onclick="removeEquipment('${eq.id}')">Excluir</button>
          </td>
        </tr>`;
      selEq.innerHTML += `<option value="${eq.id}">${eq.patrimony} - ${eq.name}</option>`;
    });

    // Ordens de Serviço
    const tbodyWo = document.getElementById('table-workorders');
    tbodyWo.innerHTML = '';
    workOrders.forEach((wo) => {
      tbodyWo.innerHTML += `
        <tr>
          <td>${wo.equipment?.patrimony} - ${wo.equipment?.name}</td>
          <td>${wo.technician?.name}</td>
          <td>${wo.type} (${wo.priority})</td>
          <td>${wo.description}</td>
          <td><span class="badge badge-${wo.status}">${wo.status}</span></td>
          <td style="display:flex; gap:6px;">
            <select onchange="changeWoStatus('${wo.id}', this.value)">
              <option value="ABERTA" ${wo.status === 'ABERTA' ? 'selected' : ''}>Aberta</option>
              <option value="EM_ANDAMENTO" ${wo.status === 'EM_ANDAMENTO' ? 'selected' : ''}>Em Andamento</option>
              <option value="CONCLUIDA" ${wo.status === 'CONCLUIDA' ? 'selected' : ''}>Concluída</option>
            </select>
            <button class="btn-danger" onclick="removeWorkOrder('${wo.id}')">X</button>
          </td>
        </tr>`;
    });

    // Usuários
    const tbodyUsers = document.getElementById('table-users');
    tbodyUsers.innerHTML = '';
    users.forEach((u) => {
      tbodyUsers.innerHTML += `
        <tr>
          <td>${u.name}</td>
          <td>${u.email}</td>
          <td><span class="badge badge-ATIVO">${u.role}</span></td>
          <td>${new Date(u.createdAt).toLocaleDateString('pt-BR')}</td>
        </tr>`;
    });
  } catch (err) {
    console.error('Erro ao carregar dados:', err);
  }
}

// ==========================================
// 4. FORMULÁRIOS (CRIAR E EDITAR)
// ==========================================
// Categorias
document.getElementById('form-category').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('cat-id').value;
  const name = document.getElementById('cat-name').value;
  try {
    if (id) await api.updateCategory(id, name);
    else await api.createCategory(name);
    resetCategoryForm();
    loadAllData();
  } catch (err) { alert(err.message); }
});
function resetCategoryForm() {
  document.getElementById('form-category').reset();
  document.getElementById('cat-id').value = '';
  document.getElementById('btn-cancel-cat').style.display = 'none';
}
document.getElementById('btn-cancel-cat').addEventListener('click', resetCategoryForm);

// Técnicos
document.getElementById('form-technician').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('tech-id').value;
  const payload = {
    name: document.getElementById('tech-name').value,
    email: document.getElementById('tech-email').value,
    phone: document.getElementById('tech-phone').value,
    specialty: document.getElementById('tech-specialty').value,
  };
  try {
    if (id) await api.updateTechnician(id, payload);
    else await api.createTechnician(payload);
    resetTechnicianForm();
    loadAllData();
  } catch (err) { alert(err.message); }
});
function resetTechnicianForm() {
  document.getElementById('form-technician').reset();
  document.getElementById('tech-id').value = '';
  document.getElementById('btn-cancel-tech').style.display = 'none';
}
document.getElementById('btn-cancel-tech').addEventListener('click', resetTechnicianForm);

// Locais
document.getElementById('form-location').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('loc-id').value;
  const payload = {
    name: document.getElementById('loc-name').value,
    cep: document.getElementById('loc-cep').value,
    street: document.getElementById('loc-street').value,
    number: document.getElementById('loc-number').value,
    district: document.getElementById('loc-district').value,
    city: document.getElementById('loc-city').value,
    state: document.getElementById('loc-state').value,
  };
  try {
    if (id) await api.updateLocation(id, payload);
    else await api.createLocation(payload);
    resetLocationForm();
    loadAllData();
  } catch (err) { alert(err.message); }
});
function resetLocationForm() {
  document.getElementById('form-location').reset();
  document.getElementById('loc-id').value = '';
  document.getElementById('btn-cancel-loc').style.display = 'none';
}
document.getElementById('btn-cancel-loc').addEventListener('click', resetLocationForm);

// Equipamentos
document.getElementById('form-equipment').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('eq-id').value;
  const payload = {
    name: document.getElementById('eq-name').value,
    patrimony: document.getElementById('eq-patrimony').value,
    acquisitionDate: document.getElementById('eq-date').value,
    categoryId: document.getElementById('eq-category').value,
    locationId: document.getElementById('eq-location').value,
    photoUrl: document.getElementById('eq-photo').value || null,
  };
  try {
    if (id) await api.updateEquipment(id, payload);
    else await api.createEquipment(payload);
    resetEquipmentForm();
    loadAllData();
  } catch (err) { alert(err.message); }
});
function resetEquipmentForm() {
  document.getElementById('form-equipment').reset();
  document.getElementById('eq-id').value = '';
  document.getElementById('btn-save-eq').textContent = 'Cadastrar Equipamento';
  document.getElementById('btn-cancel-eq').style.display = 'none';
}
document.getElementById('btn-cancel-eq').addEventListener('click', resetEquipmentForm);

// Ordens de Serviço
document.getElementById('form-workorder').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api.createWorkOrder({
      equipmentId: document.getElementById('wo-equipment').value,
      technicianId: document.getElementById('wo-technician').value,
      type: document.getElementById('wo-type').value,
      priority: document.getElementById('wo-priority').value,
      description: document.getElementById('wo-description').value,
    });
    e.target.reset();
    loadAllData();
  } catch (err) { alert(err.message); }
});

document.getElementById('search-equipment').addEventListener('input', loadAllData);

// ==========================================
// 5. FUNÇÕES GLOBAIS (BOTÕES DAS TABELAS/LISTAS)
// ==========================================
window.editCategory = (id) => {
  const item = cache.categories.find((c) => c.id === id);
  if (!item) return;
  document.getElementById('cat-id').value = item.id;
  document.getElementById('cat-name').value = item.name;
  document.getElementById('btn-cancel-cat').style.display = 'inline-block';
};

window.editTechnician = (id) => {
  const item = cache.technicians.find((t) => t.id === id);
  if (!item) return;
  document.getElementById('tech-id').value = item.id;
  document.getElementById('tech-name').value = item.name;
  document.getElementById('tech-email').value = item.email;
  document.getElementById('tech-phone').value = item.phone;
  document.getElementById('tech-specialty').value = item.specialty;
  document.getElementById('btn-cancel-tech').style.display = 'inline-block';
};

window.editLocation = (id) => {
  const item = cache.locations.find((l) => l.id === id);
  if (!item) return;
  document.getElementById('loc-id').value = item.id;
  document.getElementById('loc-name').value = item.name;
  document.getElementById('loc-cep').value = item.cep;
  document.getElementById('loc-street').value = item.street;
  document.getElementById('loc-number').value = item.number;
  document.getElementById('loc-district').value = item.district;
  document.getElementById('loc-city').value = item.city;
  document.getElementById('loc-state').value = item.state;
  document.getElementById('btn-cancel-loc').style.display = 'inline-block';
};

window.editEquipment = (id) => {
  const item = cache.equipments.find((e) => e.id === id);
  if (!item) return;
  document.getElementById('eq-id').value = item.id;
  document.getElementById('eq-name').value = item.name;
  document.getElementById('eq-patrimony').value = item.patrimony;
  document.getElementById('eq-date').value = item.acquisitionDate.split('T')[0];
  document.getElementById('eq-category').value = item.categoryId;
  document.getElementById('eq-location').value = item.locationId;
  document.getElementById('eq-photo').value = item.photoUrl || '';
  document.getElementById('btn-save-eq').textContent = 'Salvar Alterações';
  document.getElementById('btn-cancel-eq').style.display = 'inline-block';
};

window.removeCategory = async (id) => { if (confirm('Excluir categoria?')) { await api.deleteCategory(id); loadAllData(); } };
window.removeLocation = async (id) => { if (confirm('Excluir local?')) { await api.deleteLocation(id); loadAllData(); } };
window.removeTechnician = async (id) => { if (confirm('Excluir técnico?')) { await api.deleteTechnician(id); loadAllData(); } };
window.removeEquipment = async (id) => { if (confirm('Excluir equipamento?')) { await api.deleteEquipment(id); loadAllData(); } };
window.removeWorkOrder = async (id) => { if (confirm('Excluir ordem de serviço?')) { await api.deleteWorkOrder(id); loadAllData(); } };
window.changeWoStatus = async (id, status) => { await api.updateWorkOrderStatus(id, status); loadAllData(); };