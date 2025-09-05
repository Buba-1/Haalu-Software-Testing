export function currentDate(day = "today") {
  const date = new Date();
  const normalizedDay = day.toLowerCase(); // Convert input to lowercase

  if (normalizedDay === "tomorrow") {
    date.setDate(date.getDate() + 1); // Add 1 day for tomorrow
  }

  return date.toDateString();
}

