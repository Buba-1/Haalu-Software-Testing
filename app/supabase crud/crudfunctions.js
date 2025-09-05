import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@env";
import { currentDate } from "../currentdate";

// Initialize Supabase Client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const weekDays = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export async function voiceInsert(dataArray) {
  console.log("dataArray is given as", dataArray);

  if (!Array.isArray(dataArray) || dataArray.length === 0) {
    console.error("Invalid dataArray provided");
    return { error: "Invalid dataArray" };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) {
    console.error("Error fetching user:", userError);
    return { error: userError.message };
  }

  const userId = userData?.user?.id;
  if (!userId) {
    console.error("User ID is missing.");
    return { error: "User ID is missing" };
  }

  const insertPromises = dataArray.map(async (dataObject) => {
    const dayValue = dataObject?.day
      ? weekDays.includes(dataObject.day.toLowerCase())
        ? dataObject.day.toLowerCase()
        : currentDate(dataObject.day)
      : currentDate("today");

    let tableName;
    let insertData = {
      title: dataObject.title,
      body: dataObject.body,
      day: dayValue,
      user_id: userId,
    };

    if (dataObject.category === "notes") {
      tableName = "notes";
      insertData.class = dataObject?.class;
    } else if (dataObject.category === "journals") {
      tableName = "journals";
    } else if (dataObject.category === "schedule") {
      tableName = "schedule";
      insertData.hours = dataObject.duration?.hours || null;
      insertData.minutes = dataObject.duration?.minutes || null;
    } else {
      return { error: `Invalid category: ${dataObject.category}` };
    }

    const { data, error } = await supabase.from(tableName).insert(insertData);

    if (error) {
      console.error(`Error inserting into ${tableName}:`, error);
      return { error: error.message, table: tableName };
    }

    return data;
  });

  const results = await Promise.allSettled(insertPromises);
  console.log("Insertion results:", results);

  return results;
}

// function for selecting schedules based on the option
export async function fetchSchedule(option) {
  if (option === "today") {
    const { data, error } = await supabase
      .from("schedule")
      .select()
      .eq("day", currentDate("today"))
      .order("created_at", { ascending: false });
    return data;
  }

  if (option === "tomorrow") {
    const { data, error } = await supabase
      .from("schedule")
      .select()
      .eq("day", currentDate("tomorrow"))
      .order("created_at", { ascending: false });
    return data;
  }
  if (option === "older") {
    const { data, error } = await supabase
      .from("schedule")
      .select()
      .not(
        "day",
        "in.(" +
          [
            currentDate("today"),
            currentDate("tomorrow"),
            "monday",
            "tuesday",
            "wednesday",
            "thursday",
            "friday",
            "saturday",
            "sunday",
          ].join(",") +
          ")"
      )
      .order("created_at", { ascending: false });
    return data;
  }
}

export const textUpdate = async (table, id, title, body) => {
  const { data, error } = await supabase
    .from(table)
    .update({
      title: title,
      body: body,
    })
    .eq("id", id);
  return data;
};


export const voiceUpdateOrInsert = async (object) => {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) {
    console.error("Error fetching user:", userError);
    return { error: userError.message };
  }
  const userId = userData?.user?.id;
  if (!userId) {
    console.error("User ID is missing.");
    return { error: "User ID is missing" };
  }

  /* 
         const obj = {
  category: customizeCategory,
  id: customizationId,
  title: dataArray[0].title,
  body: dataArray[0].body,
  class: dataArray[0].class,
  reference: dataArray[0].reference ?? null,
};

    */

  if (object.class === "Update") {
    const { data, error } = await supabase.from(object.category).update({
      title: object.title,
      body: object.body,
    }).eq("id", object.id);
    return data;
  }
  if (object.class === "Generate") {
    const { data, error } = await supabase.from(object.category).insert({
      title: object.title,
      body: object.body,
      reference: object.reference ?? null,
      user_id: userId,
      day: currentDate("today"),
      class: "ai_generated",
    });
    return data;
  }
  if (object.class === "Extract") {
    const { data, error } = await supabase.from(object.category).insert({
      title: object.title,
      body: object.body,
      reference: object.reference ?? null,
      user_id: userId,
      day: currentDate("today"),
      class: "ai_generated",
    });
    return data;
  }
};

export const textInsert = async (object) => {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    console.error("Error fetching user:", userError);
    return { error: userError.message };
  }

  const userId = userData?.user?.id;
  if (!userId) {
    console.error("User ID is missing.");
    return { error: "User ID is missing" };
  }
  const { data, error } = await supabase.from(object.category).insert({
    title: object.title,
    body: object.body,
    user_id: userId,
    day: currentDate("today"),
  });
  return data;
};

export const fetchWeeklySchedule = async (day) => {
  try {
    const { data, error } = await supabase
      .from("schedule")
      .select()
      .eq("day", day)
      .order("created_at", { ascending: false });
    return data;
  } catch (error) {
    console.error("Error fetching weekly schedule:", error);
    return { error: error.message };
  }
};

export const dbMarkAsComplete = async (obj) => {
  try {
    const { table, idArray } = obj;

    for (const id of idArray) {
      const { error } = await supabase
        .from(table)
        .update({ status: "complete" })
        .eq("id", id);

      if (error) throw error;
    }

    return { success: true };
  } catch (error) {
    console.error("Error marking tasks as complete:", error);
    return { error: error.message };
  }
};

