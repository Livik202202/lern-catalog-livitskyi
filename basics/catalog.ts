type Resource = {
  id: number;
  title: string;
  minutes: number;
};

const resources: Resource[] = [
  { id: 1, title: "Git для початківців", minutes: 10 },
  { id: 2, title: "Вступ до TypeScript", minutes: 20 },
  { id: 3, title: "Компоненти React Native", minutes: 30 },
];

function selectResources(items: Resource[], maxMinutes: number): Resource[] {
  return items.filter((item) => item.minutes <= maxMinutes);
}

for (const limit of [20, 0]) {
  const selected = selectResources(resources, limit);
  console.log("Межа " + limit + ":", selected);
  console.log("Кількість:", selected.length);
}
