const API_URL = "http://127.0.0.1:5000";

const form = document.getElementById("formEmpreendedor");
const lista = document.getElementById("listaEmpreendedores");
const busca = document.getElementById("busca");
const btnSalvar = document.getElementById("btnSalvar");
const btnCancelar = document.getElementById("btnCancelar");

let empreendedores = [];

document.addEventListener("DOMContentLoaded", () => {
  carregarCategorias();
  listarEmpreendedores();
  btnCancelar.style.display = "none";
});

async function carregarCategorias() {
  try {
    const resposta = await fetch(`${API_URL}/categorias`);
    const categorias = await resposta.json();

    const select = document.getElementById("categoria");
    select.innerHTML = '<option value="">Selecione uma categoria</option>';

    categorias.forEach(categoria => {
      const option = document.createElement("option");
      option.value = categoria;
      option.textContent = categoria;
      select.appendChild(option);
    });
  } catch (erro) {
    alert("Erro ao carregar categorias. Verifique se a API está rodando.");
  }
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const id = document.getElementById("id").value;

  const empreendedor = {
    nome: document.getElementById("nome").value,
    categoria: document.getElementById("categoria").value,
    descricao: document.getElementById("descricao").value,
    telefone: document.getElementById("telefone").value,
    instagram: document.getElementById("instagram").value,
    endereco: document.getElementById("endereco").value
  };

  try {
    if (id) {
      await fetch(`${API_URL}/empreendedores/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(empreendedor)
      });

      alert("Cadastro atualizado com sucesso!");
    } else {
      await fetch(`${API_URL}/empreendedores`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(empreendedor)
      });

      alert("Empreendedor cadastrado com sucesso!");
    }

    limparFormulario();
    listarEmpreendedores();
  } catch (erro) {
    alert("Erro ao salvar. Verifique se a API está rodando.");
  }
});

async function listarEmpreendedores() {
  try {
    const resposta = await fetch(`${API_URL}/empreendedores`);
    empreendedores = await resposta.json();
    renderizarCards(empreendedores);
  } catch (erro) {
    lista.innerHTML = '<p class="vazio">Não foi possível conectar com a API.</p>';
  }
}

function renderizarCards(dados) {
  lista.innerHTML = "";

  if (dados.length === 0) {
    lista.innerHTML = '<p class="vazio">Nenhum empreendedor encontrado.</p>';
    return;
  }

  dados.forEach(item => {
    const telefoneLimpo = item.telefone.replace(/\D/g, "");
    const instagramLimpo = item.instagram ? item.instagram.replace("@", "") : "";

    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <h3>${item.nome}</h3>
      <span class="categoria">${item.categoria}</span>
      <p>${item.descricao || "Sem descrição informada."}</p>
      <p><strong>Telefone:</strong> ${item.telefone}</p>
      <p><strong>Endereço:</strong> ${item.endereco || "Não informado"}</p>
      <div class="acoes">
        <button onclick="buscarPorId(${item.id})">Ver</button>
        <button class="editar" onclick="prepararEdicao(${item.id})">Editar</button>
        <button class="excluir" onclick="deletarEmpreendedor(${item.id})">Excluir</button>
        <a href="https://wa.me/55${telefoneLimpo}" target="_blank">WhatsApp</a>
        ${instagramLimpo ? `<a class="instagram" href="https://instagram.com/${instagramLimpo}" target="_blank">Instagram</a>` : ""}
      </div>
    `;

    lista.appendChild(card);
  });
}

async function buscarPorId(id) {
  try {
    const resposta = await fetch(`${API_URL}/empreendedores/${id}`);
    const item = await resposta.json();

    alert(
      `Negócio: ${item.nome}\n` +
      `Categoria: ${item.categoria}\n` +
      `Telefone: ${item.telefone}\n` +
      `Endereço: ${item.endereco || "Não informado"}`
    );
  } catch (erro) {
    alert("Erro ao buscar empreendedor.");
  }
}

async function prepararEdicao(id) {
  try {
    const resposta = await fetch(`${API_URL}/empreendedores/${id}`);
    const item = await resposta.json();

    document.getElementById("id").value = item.id;
    document.getElementById("nome").value = item.nome;
    document.getElementById("categoria").value = item.categoria;
    document.getElementById("descricao").value = item.descricao;
    document.getElementById("telefone").value = item.telefone;
    document.getElementById("instagram").value = item.instagram;
    document.getElementById("endereco").value = item.endereco;

    btnSalvar.textContent = "Salvar edição";
    btnCancelar.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (erro) {
    alert("Erro ao carregar dados para edição.");
  }
}

async function deletarEmpreendedor(id) {
  const confirmar = confirm("Tem certeza que deseja excluir este cadastro?");

  if (!confirmar) {
    return;
  }

  try {
    await fetch(`${API_URL}/empreendedores/${id}`, {
      method: "DELETE"
    });

    alert("Cadastro excluído com sucesso!");
    listarEmpreendedores();
  } catch (erro) {
    alert("Erro ao excluir empreendedor.");
  }
}

busca.addEventListener("input", () => {
  const termo = busca.value.toLowerCase();

  const filtrados = empreendedores.filter(item =>
    item.nome.toLowerCase().includes(termo) ||
    item.categoria.toLowerCase().includes(termo)
  );

  renderizarCards(filtrados);
});

function limparFormulario() {
  form.reset();
  document.getElementById("id").value = "";
  btnSalvar.textContent = "Cadastrar";
  btnCancelar.style.display = "none";
}

btnCancelar.addEventListener("click", limparFormulario);
