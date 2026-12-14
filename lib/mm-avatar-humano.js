export const personagensAvatar = {
  teo: "Teo",
  luna: "Luna",
  nico: "Nico",
};

export const coresDeCabelo = { escuro: "Escuro", loiro: "Loiro" };

export function montarAvatarHumano(personagem, cabelo) {
  return Object.hasOwn(personagensAvatar, personagem) && Object.hasOwn(coresDeCabelo, cabelo)
    ? `${personagem}-${cabelo}` : null;
}

export function avatarHumano(id) {
  if (typeof id !== "string") return null;
  const [personagem, cabelo] = id.split("-");
  if (montarAvatarHumano(personagem, cabelo) !== id) return null;
  return { personagem, cabelo, nome: personagensAvatar[personagem] };
}

