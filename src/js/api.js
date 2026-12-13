const API_URL = "https://graphql.anilist.co";

export async function getRandomAnime(id){
    const query = `
    query ($page: Int, $perPage: Int, $startDate: FuzzyDateInt) {
        Page(page: $page, perPage: $perPage) {
            media(
                type: ANIME,
                sort: POPULARITY_DESC,
                isAdult: false,
                genre_not_in: ["Hentai"],
                status_in: [RELEASING, FINISHED],
                startDate_greater: $startDate
            ) {
                id
                title { romaji english }
                coverImage { large }
                episodes
                averageScore
                genres
                description
            }
        }
    }
`;

    const page = Math.floor(Math.random() * 100) + 1;

    const variables = {
        page: page,
        perPage: 50
    };

    try{
        const response = await fetch(API_URL,{
            method: "POST",
            headers:{
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                query,
                variables
            })
        });

        if (!response.ok){
            throw new Error(`http error: ${response.status}`)
        };

        const result = await response.json();

        if (result.errors){
            throw new Error(result.errors[0].menssage);
        };

        const animes = result.data.Page.media;

        if (animes.length === 0){
            throw new Error("Nenhum anuime encontrado")
        };

        const randomIndex = Math.floor(Math.random() * animes.length)

        return animes[randomIndex]
    } catch (error) {
        console.error("Erro ao buscar o anime: ", error)
        return null
    }
}