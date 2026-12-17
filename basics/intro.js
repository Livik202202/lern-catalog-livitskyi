const catalogName = "Каталог навчальних ресурсів";

function describeDuration(minutes) {
  if (minutes <= 15) {
    return catalogName + ": коротке заняття";
  }
  return catalogName + ": довге заняття";
}

console.log(describeDuration(15));
console.log(describeDuration(16));
