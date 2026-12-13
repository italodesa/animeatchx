# Animeatchx

Um site para descobrir animes no estilo "Tinder": os animes aparecem um por vez em cards, e você desliza para a direita para curtir ou para a esquerda para passar. Funciona no desktop e no celular.

> **Projeto educacional, sem fins lucrativos.**
> Este projeto foi criado apenas para fins de estudo e prática de desenvolvimento web. Ele não é comercial, não gera renda e não deve ser usado para esse fim.

---

## Funcionalidades

- Cards de animes aleatórios com capa, nota, número de episódios, gêneros e sinopse
- Swipe por arrastar (mouse ou toque), pelos botões ou pelas setas do teclado
- Fila de animes pré-carregados para uma navegação sem espera
- Lista de favoritos salva no navegador (`localStorage`)
- Layout responsivo para desktop e celular

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES Modules)
- [AniList GraphQL API](https://docs.anilist.co)

---

## API utilizada e créditos

Todos os dados dos animes (títulos, capas, notas, gêneros, número de episódios e sinopses) vêm da **API GraphQL da [AniList](https://anilist.co)**.

- Site: https://anilist.co
- Documentação da API: https://docs.anilist.co
- Endpoint utilizado: `https://graphql.anilist.co`

Os créditos pelos dados e pela infraestrutura vão para a **AniList** e para a comunidade que mantém o catálogo. As imagens, os títulos e as descrições pertencem aos seus respectivos detentores de direitos (estúdios, editoras e autores).

Este projeto **não é afiliado, patrocinado ou endossado pela AniList**. O uso da API segue os termos de uso da AniList, que podem ser consultados na documentação oficial.

---

## Como rodar

Como o projeto usa ES Modules, ele precisa ser aberto por um servidor local (abrir o `index.html` direto no navegador não funciona).

**Opção 1: Live Server (VS Code)**

1. Instale a extensão *Live Server*.
2. Clique com o botão direito no `index.html` e escolha *Open with Live Server*.


```

## Estrutura

```
.
├── index.html   # estrutura da página
├── style.css    # estilos e layout responsivo
├── main.js      # lógica dos cards, swipe e favoritos
└── api.js       # requisição à API da AniList
```

---

## Aviso

Este é um projeto de estudo, sem fins lucrativos e sem qualquer intenção de violar direitos autorais. Se você é detentor de direitos sobre algum conteúdo exibido e deseja a remoção, entre em contato.