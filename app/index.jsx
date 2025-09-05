import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
} from "react-native";
import { Keyboard, TouchableWithoutFeedback } from "react-native";
import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";
import { useRouter } from "expo-router";
import {
  Feather,
  Ionicons,
  MaterialIcons,
  FontAwesome,
} from "@expo/vector-icons";
import React, { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY, DEEPGRAM_API_KEY } from "@env";
import {
  journalsamples,
  notesSample,
  dailySchedule,
  weeklyAndOlderSchedule,
} from "./sampledata";
import { Audio } from "expo-av";
import { openaiCreate } from "./edgefunctions";
import { voiceCustomize } from "./edgefunctions";
import WavyShape from "./wave";
import {
  dbMarkAsComplete,
  voiceInsert,
  fetchWeeklySchedule,
  textUpdate,
  fetchSchedule,
  textInsert,
  voiceUpdateOrInsert,
} from "./supabase crud/crudfunctions";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function Background() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const timerRef = useRef(null);
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [tomorrowSchedule, setTomorrowSchedule] = useState([]);
  const [olderSchedule, setOlderSchedule] = useState([]);
  const [weeklyScheduleDataToDisplay, setWeeklyScheduleDataToDisplay] =
    useState([]);

  const [showBrandWindow, setShowBrandWindow] = useState(true);
  const [activeSchedule, setActiveSchedule] = useState("today");
  const [activeCategory, setActiveCategory] = useState("");
  const [showTodaySchedule, setShowTodaySchedule] = useState(true);
  const [showTomorrowSchedule, setShowTomorrowSchedule] = useState(false);
  const [showOlderSchedule, setShowOlderSchedule] = useState(false);
  const [showWeeklySchedule, setShowWeeklySchedule] = useState(false);
  const [fetchedNotes, setFetchedNotes] = useState([]);
  const [fetchedJournals, setFetchedJournals] = useState([]);
  const [fetchedSchedules, setFetchedSchedules] = useState();
  const [isEditingWithText, setIsEditingWithText] = useState(false);
  const [typedData, setTypedData] = useState({
    title: "",
    body: "",
  });

  // Add viewBody state
  const [viewBody, setViewBody] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);

  // Add checkedItems state
  const [checkedItems, setCheckedItems] = useState([]);

  // Add checkedItemIndex state
  const [checkedItemIndex, setCheckedItemIndex] = useState([]);

  /* *****  Switches will be here  *********/
  const [optionsMode, setOptionsMode] = useState(false);
  const [typeMode, setTypeMode] = useState(false);
  const [showcheckbox, setShowcheckbox] = useState(false);
  const [checkBoxMode, setCheckBoxMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [normalMode, setNormalMode] = useState(true);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [formHeader, setFormHeader] = useState("");
  const [recording, setRecording] = useState(null);
  const [category, setCategory] = useState("");
  const [shecduleCategory, setShecduleCategory] = useState("");
  const [customizeCategory, setCustomizeCategory] = useState("");
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [customizationId, setCustomizationId] = useState(null);
  const [customizationVariables, setCustomizationVariables] = useState({
    title: "",
    body: "",
    index: null,
    id: null,
  });

  useEffect(() => {
    Audio.requestPermissionsAsync();

    return () => {
      console.log("Component remounted");
    };
  }, []);

  // Function to get user login status using Supabase
  /*
  useEffect(() => {
    // Initial auth check
    const checkUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data?.user) {
        console.log("User not logged in, redirecting...");
        setIsLoggedIn(false);
        router.push("/sigin");
      } else {
        console.log("Fetched user:", data);
        setIsLoggedIn(true);
      }
    };

    checkUser();

    // Listen for auth state changes (login, logout, etc.)
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          console.log("Session ended or user signed out, redirecting...");
          setIsLoggedIn(false);
          router.push("/signin");
        } else {
          console.log("Auth session changed:", session);
          setIsLoggedIn(true);
        }
      }
    );

    // Cleanup the listener on unmount
    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);
    */
  useEffect(() => {
    console.log("activeSchedule updated to:", activeSchedule);
  }, [activeSchedule]);

  const handleCustomize = async () => {
    if (checkedItemIndex.length == 1 && checkedItems.length == 1) {
      setIsCustomizing(true);
      setCustomizeCategory(category);
      setCustomizationId(checkedItems[0]);
      startRecording();
      setCheckBoxMode(false);

      if (category === "journals") {
        setCustomizationVariables({
          title: fetchedJournals[checkedItemIndex[0]].title,
          body: fetchedJournals[checkedItemIndex[0]].body,
        });
      }
      if (category === "notes") {
        setCustomizationVariables({
          title: fetchedNotes[checkedItemIndex[0]].title,
          body: fetchedNotes[checkedItemIndex[0]].body,
        });
      }
      /*
      console.log("Customization Index:", checkedItemIndex[0]);
      console.log("Customization Id:", customizationId);
      console.log("Customization Category:", customizeCategory);
      console.log("isCustomizing state :   ", isCustomizing);
      console.log("Checked Items array:", checkedItems);
      console.log(
        "Checked Items array 1st index giving out the DB id :",
        checkedItems[0]
      );
      console.log("Customization Variables:  ", customizationVariables);
      */
    } else {
      alert("Please select only one item to customise");
    }
  };

  const startTimer = () => {
    if (timerRef.current) return; // Prevent multiple intervals

    timerRef.current = setInterval(() => {
      setSeconds((prevSeconds) => {
        if (prevSeconds === 59) {
          setMinutes((prevMinutes) => prevMinutes + 1);
          return 0;
        }
        return prevSeconds + 1;
      });
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setMinutes(0); // reset minutes
    setSeconds(0); // reset seconds
  };

  const startRecording = async () => {
    setNormalMode(false);
    setIsRecording(true);
    startTimer();
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Permission to access microphone is required!");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY
      );
      setRecording(recording);
    } catch (error) {
      console.error("Failed to start recording:", error);
    }
  };

  const cancelRecording = async () => {
    setIsRecording(false);
    setNormalMode(true);
    setIsCustomizing(false);
    clearCheckedItems();
    setShowcheckbox(false);
    stopTimer();

    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      console.log("Recording canceled. File saved at:", uri);

      if (Platform.OS !== "web") {
        await FileSystem.deleteAsync(uri);
        console.log("Recording file deleted:", uri);
      } else {
        console.log("No need to delete file on web platform.");
      }
    } catch (error) {
      console.log("Error stopping or deleting recording:", error);
    }

    setRecording(null); // Clear it AFTER stopping
  };

  const sendRecording = async () => {
    stopTimer();
    if (!recording) return;

    setRecording(null);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    console.log("Recording saved at URI:", uri);
    sendToDeepgram(uri);
    setNormalMode(true);
    setIsRecording(false);
    setShowcheckbox(false);
    setIsCustomizing(false);
    clearCheckedItems();
  };

  const sendToDeepgram = async (uri) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();

      const deepgramResponse = await fetch(
        "https://api.deepgram.com/v1/listen?model=nova-3",
        {
          method: "POST",
          headers: {
            Authorization: `Token ${DEEPGRAM_API_KEY}`,
            "Content-Type": "audio/m4a",
          },
          body: blob,
        }
      );
      const result = await deepgramResponse.json();
      const words = result.results.channels[0].alternatives[0].transcript;
      console.log("transcription is :   ", words);
      console.log("isCustomizing state :  ", isCustomizing);

      if (!words || words.trim() === "") {
        console.log("Transcription is empty");
        alert(
          "Your voice request was not received. Please speak clearly, avoid noisy environments, and ensure your microphone is working properly."
        );
        return;
      }

      if (!isCustomizing) {
        const obtained = await openaiCreate(words);
        const dataArray =
          typeof obtained?.choices[0]?.message?.content === "string"
            ? JSON.parse(obtained.choices[0].message.content)
            : obtained.choices[0].message.content;
        console.log("dataArray from voiceInsert :  ", dataArray);
        console.log("dataArray is an array :  ", Array.isArray(dataArray));
        await voiceInsert(dataArray);
      }

      if (isCustomizing) {
        const obtained = await voiceCustomize({
          title: customizationVariables.title,
          body: customizationVariables.body,
          request: words,
        });
        const dataArray =
          typeof obtained?.choices[0]?.message?.content === "string"
            ? JSON.parse(obtained.choices[0].message.content)
            : obtained.choices[0].message.content;
        console.log("dataArray from voiceCustomize :  ", dataArray);
        console.log("dataArray is an array :  ", Array.isArray(dataArray));
        let obj = {
          category: customizeCategory,
          id: customizationId,
          title: dataArray[0].title,
          body: dataArray[0].body,
          class: dataArray[0].class,
          reference: dataArray[0].reference ?? null,
        };
        //await voiceUpdateOrInsert(customizeCategory, customizationId, dataArray[0].title, dataArray[0].body);
        await voiceUpdateOrInsert(obj);
      }

      console.log("shecduleCategory............", shecduleCategory);
      console.log("category............", category);
      updateUi();

      // the consoles start here to help me see the under the hood
      /*console.log("obtained is given as", obtained);
      console.log("dataArray is given as", dataArray);
      //console.log(obtained.choices[0].message.content);
      console.log("Full API response:", obtained);
      console.log("Message content here:", obtained.choices[0].message.content); */

      // the console ends here to indicate the data that will be deleted
    } catch (error) {
      console.error("Error sending audio to Deepgram:", error);
    }
  };

  /************
   ********
   */

  const enableCheckBoxMode = () => {
    setCheckBoxMode(true);
    setShowcheckbox(true);
    setOptionsMode(false);
  };
  const cancelCheckBoxMode = () => {
    clearCheckedItems();
    setShowcheckbox(false);
    setNormalMode(true);
    setIsCustomizing(false);
  };

  /* *****  End of Switches  *********/

  /// switch functions//////

  const handleInputChange = (field, value) => {
    setTypedData({
      ...typedData,
      [field]: value,
    });
  };
  const cancelTypeMode = () => {
    Keyboard.dismiss();
    setTypeMode(false);
    setNormalMode(true);
    setCheckBoxMode(false);
    setShowcheckbox(false);
    setOptionsMode(false);
    setTypedData({ title: "", body: "" });
    clearCheckedItems();
    setIsEditingWithText(false);
  };

  const enableTypeMode = () => {
    setTypeMode(true);
    setOptionsMode(false);
    setNormalMode(true);
    setFormHeader(`Adding to your ${category}`);
  };

  const enableOptionsMode = () => {
    setNormalMode(false);
    setOptionsMode(true);
  };
  const cancelOptionsMode = () => {
    setNormalMode(true);
    setOptionsMode(false);
  };

  const journalClicked = () => {
    setShowSimpleData(true);
  };

  const hideAllScreens = () => {
    setShowSchedule(false);
    setShowJournal(false);
    setShowNotes(false);
    setShowBrandWindow(false);
  };

  const enableSchedules = () => {
    hideAllScreens();
    setShowSchedule(true);
    setCategory("schedule");
    setActiveCategory("schedule");
    getTodaySchedule();
  };

  const enableJournals = () => {
    hideAllScreens();
    setShowJournal(true);
    setCategory("journals");
    setActiveCategory("journals");
  };

  const enableNotes = () => {
    hideAllScreens();
    setShowNotes(true);
    setCategory("notes");
    setActiveCategory("notes");
  };

  const enableAnalytics = () => {
    hideAllScreens();
  };

  // Add function to toggle body view
  const toggleBodyView = (id) => {
    if (selectedItemId === id) {
      setViewBody(!viewBody);
    } else {
      setSelectedItemId(id);
      setViewBody(true);
    }
  };

  // Function to toggle item selection
  const toggleItemSelection = (id, index) => {
    if (checkedItems.includes(id)) {
      // Remove item if already selected
      setCheckedItems(checkedItems.filter((itemId) => itemId !== id));
    } else {
      // Add item if not selected
      setCheckedItems([...checkedItems, id]);
    }

    // Handle index toggling (new code)
    if (checkedItemIndex.includes(index)) {
      // Remove index if already in array
      setCheckedItemIndex(checkedItemIndex.filter((idx) => idx !== index));
    } else {
      // Add index if not in array
      setCheckedItemIndex([...checkedItemIndex, index]);
    }
  };

  // End pf switch functions

  // Add this function to clear all checked items and exit checkbox mode
  const clearCheckedItems = () => {
    setCheckedItems([]);
    setCheckedItemIndex([]);
    setCheckBoxMode(false);
  };
  // Add this function to handle the Complete button click

  // Function to handle text editing of selected items
  const editWithText = () => {
    setFormHeader(`Editing on your ${category}`);
    if (checkedItemIndex.length === 0) {
      alert("Please select an item to edit");
      return;
    }
    if (checkedItemIndex.length > 1) {
      alert("Only 1 item can be edited at a time");
      return;
    }
    // Get the selected index
    const selectedIndex = checkedItemIndex[0];
    let item;
    // Find the item in the appropriate array based on current category
    if (category === "notes") {
      item = fetchedNotes[selectedIndex];
    } else if (category === "journals") {
      item = fetchedJournals[selectedIndex];
    } else if (category === "schedule" && shecduleCategory === "today") {
      item = todaySchedule[selectedIndex];
    } else if (category === "schedule" && shecduleCategory === "tomorrow") {
      item = tomorrowSchedule[selectedIndex];
    } else if (category === "schedule" && shecduleCategory === "older") {
      item = olderSchedule[selectedIndex];
    }
    if (item) {
      // Populate the form with the selected item's data
      setTypedData({
        title: item.title,
        body: item.body,
      });
      // Enable type mode to show the modal
      enableTypeMode();
      setFormHeader(`Editing on your ${category}`);
      setIsEditingWithText(true);
      console.log("edit with text state has been set to: ", isEditingWithText);
    }
  };

  const inserOrUpdateWithText = async () => {
    Keyboard.dismiss();
    setTypeMode(false);
    try {
      const { data: user, error } = await supabase.auth.getUser();
      if (error) {
        console.error("Error fetching user:", error);
        return;
      }
      const userId = user?.user?.id;

      console.log("isEditingWithText status", isEditingWithText);

      if (isEditingWithText) {
        console.log("Editing with text");
        let item;
        const selectedIndex = checkedItemIndex[0];
        if (category === "journals") {
          item = fetchedJournals[selectedIndex];
        }
        if (category === "notes") {
          item = fetchedNotes[selectedIndex];
        }
        if (category === "schedule" && shecduleCategory === "today") {
          item = todaySchedule[selectedIndex];
        }
        if (category === "schedule" && shecduleCategory === "tomorrow") {
          item = tomorrowSchedule[selectedIndex];
        }
        if (category === "schedule" && shecduleCategory === "older") {
          item = olderSchedule[selectedIndex];
        }
        await textUpdate(category, item.id, typedData.title, typedData.body);
      }
      if (!isEditingWithText) {
        await textInsert({
          category: category,
          title: typedData.title,
          body: typedData.body,
        });
      }

      setTypedData({ title: "", body: "" });
      cancelTypeMode();
      setIsEditingWithText(false);
      updateUi();

      if (response.error) {
        console.error("Insert Error:", response.error);
      }
    } catch (err) {
      console.error("Unexpected Error:", err);
    }
  };
  const fetchNotes = async () => {
    enableNotes();
    const { data, error } = await supabase
      .from("notes")
      .select()
      .order("created_at", { ascending: false });
    setFetchedNotes(data);
    console.log(data);
  };

  const fetchJournals = async () => {
    enableJournals();
    const { data, error } = await supabase
      .from("journals")
      .select()
      .order("created_at", { ascending: false });
    setFetchedJournals(data);
  };
  const deleteFromDB = async () => {
    let data, error;

    if (checkedItems.length === 1) {
      // Case for a single item
      ({ data, error } = await supabase
        .from(category)
        .delete()
        .eq("id", checkedItems[0])); // Use 'eq' for a single item
    } else if (checkedItems.length > 1) {
      // Case for multiple items
      ({ data, error } = await supabase
        .from(category)
        .delete()
        .in("id", checkedItems)); // Use 'in' for multiple items
    }

    updateUi();

    if (error) {
      console.error("Delete Error:", error);
    } else {
      console.log("Deleted items:", data);
    }

    setCheckBoxMode(false);
    setNormalMode(true);
  };

  const handleMarkAsComplete = async () => {
    setCheckBoxMode(false);
    setNormalMode(true);
    console.log("checked items Array :  ", checkedItems);
    setShowcheckbox(false);
    await dbMarkAsComplete({ table: "schedule", idArray: checkedItems });
    updateUi();
    clearCheckedItems();
  };

  const getTodaySchedule = async () => {
    setShowTodaySchedule(true);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(false);
    setActiveSchedule("today");
    setShecduleCategory("today");
    const data = await fetchSchedule("today");
    setTodaySchedule(data);
    console.log("activeSchedule is", activeSchedule);
  };
  const getTomorrowSchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(true);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(false);
    setActiveSchedule("tomorrow");
    setShecduleCategory("tomorrow");
    const data = await fetchSchedule("tomorrow");
    setTomorrowSchedule(data);
    console.log("activeSchedule is", activeSchedule);
  };
  const getOlderSchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(true);
    setShowWeeklySchedule(false);
    setActiveSchedule("older");
    setShecduleCategory("older");
    const data = await fetchSchedule("older");
    setOlderSchedule(data);
    console.log("activeSchedule is", activeSchedule);
  };
  const getMondaySchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(true);
    setActiveSchedule("monday");
    setShecduleCategory("monday");
    const data = await fetchWeeklySchedule("monday");
    setWeeklyScheduleDataToDisplay(data);
    console.log("activeSchedule is", activeSchedule);
  };
  const getTuesdaySchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(true);
    setActiveSchedule("tuesday");
    setShecduleCategory("tuesday");
    const data = await fetchWeeklySchedule("tuesday");
    setWeeklyScheduleDataToDisplay(data);
    // supabase fetch wil be here
  };
  const getWednesdaySchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(true);
    setActiveSchedule("wednesday");
    setShecduleCategory("wednesday");
    const data = await fetchWeeklySchedule("wednesday");
    setWeeklyScheduleDataToDisplay(data);
    // supabase fetch wil be here
  };
  const getThursdaySchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(true);
    setActiveSchedule("thursday");
    setShecduleCategory("thursday");
    const data = await fetchWeeklySchedule("thursday");
    setWeeklyScheduleDataToDisplay(data);
    // supabase fetch wil be here
  };
  const getFridaySchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(true);
    setActiveSchedule("friday");
    setShecduleCategory("friday");
    const data = await fetchWeeklySchedule("friday");
    setWeeklyScheduleDataToDisplay(data);
    // supabase fetch wil be here
  };
  const getSaturdaySchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(true);
    setActiveSchedule("saturday");
    setShecduleCategory("saturday");
    const data = await fetchWeeklySchedule("saturday");
    setWeeklyScheduleDataToDisplay(data);
    // supabase fetch wil be here
  };
  const getSundaySchedule = async () => {
    setShowTodaySchedule(false);
    setShowTomorrowSchedule(false);
    setShowOlderSchedule(false);
    setShowWeeklySchedule(true);
    setActiveSchedule("sunday");
    setShecduleCategory("sunday");
    const data = await fetchWeeklySchedule("sunday");
    setWeeklyScheduleDataToDisplay(data);
    // supabase fetch wil be here
  };
  const updateUi = () => {
    if (category === "journals") {
      fetchJournals();
    }
    if (category === "notes") {
      fetchNotes();
    }
    if (category === "schedule" && shecduleCategory === "today") {
      getTodaySchedule();
    }
    if (category === "schedule" && shecduleCategory === "tomorrow") {
      getTomorrowSchedule();
    }
    if (category === "schedule" && shecduleCategory === "older") {
      getOlderSchedule();
    }
    if (category === "schedule" && shecduleCategory === "monday") {
      getMondaySchedule();
    }
    if (category === "schedule" && shecduleCategory === "tuesday") {
      getTuesdaySchedule();
    }
    if (category === "schedule" && shecduleCategory === "wednesday") {
      getWednesdaySchedule();
    }
    if (category === "schedule" && shecduleCategory === "thursday") {
      getThursdaySchedule();
    }
    if (category === "schedule" && shecduleCategory === "friday") {
      getFridaySchedule();
    }
    if (category === "schedule" && shecduleCategory === "saturday") {
      getSaturdaySchedule();
    }
    if (category === "schedule" && shecduleCategory === "sunday") {
      getSundaySchedule();
    }
  };
  return isLoggedIn ? (
    <View style={styles.background}>
      <View style={styles.section1}>
        {showBrandWindow && (
          <View style={styles.brandView}>
            <Text style={styles.brandAi}>
              Haalu <Text style={styles.ai}>AI</Text>
            </Text>
            <Text style={styles.paraa}>your daily assistant</Text>
            <Text style={styles.parab}>just use your voice</Text>
            <WavyShape />
          </View>
        )}
        {showSchedule && (
          <View style={styles.viewA}>
            <View style={styles.weekDays}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scheduleOptionsContainer}
              >
                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "today" && styles.scheduleOptionActive,
                  ]}
                  onPress={getTodaySchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "today" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Today
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "tomorrow" &&
                      styles.scheduleOptionActive,
                  ]}
                  onPress={getTomorrowSchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "tomorrow" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Tomorrow
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "older" && styles.scheduleOptionActive,
                  ]}
                  onPress={getOlderSchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "older" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Older
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "monday" && styles.scheduleOptionActive,
                  ]}
                  onPress={getMondaySchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "monday" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Monday
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "tuesday" && styles.scheduleOptionActive,
                  ]}
                  onPress={getTuesdaySchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "tuesday" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Tuesday
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "wednesday" &&
                      styles.scheduleOptionActive,
                  ]}
                  onPress={getWednesdaySchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "wednesday" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Wednesday
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "thursday" &&
                      styles.scheduleOptionActive,
                  ]}
                  onPress={getThursdaySchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "thursday" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Thursday
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "friday" && styles.scheduleOptionActive,
                  ]}
                  onPress={getFridaySchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "friday" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Friday
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "saturday" &&
                      styles.scheduleOptionActive,
                  ]}
                  onPress={getSaturdaySchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "saturday" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Saturday
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.scheduleOption,
                    activeSchedule === "sunday" && styles.scheduleOptionActive,
                  ]}
                  onPress={getSundaySchedule}
                >
                  <Text
                    style={[
                      styles.scheduleOptionText,
                      activeSchedule === "sunday" &&
                        styles.scheduleOptionTextActive,
                    ]}
                  >
                    Sunday
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
            {/* the today sachedule will be here */}
            {/* <Text style={styles.category}>My Schedule</Text> */}
            {showTodaySchedule && (
              <ScrollView
                style={styles.shedulesWindow}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollViewItems}
              >
                {/* todaySchedule */}
                {/*////  dailySchedule */}

                {dailySchedule.length > 0 && (
                  <View style={styles.myItem}>
                    <View>
                      <Text style={styles.my}>My Schedule</Text>
                      <Text style={styles.my}>For Today</Text>
                    </View>
                    <Text style={styles.mylength}>{dailySchedule.length}</Text>
                  </View>
                )}

                {dailySchedule.length > 0 ? (
                  todaySchedule.map((item, index) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.todoItem}
                      onPress={() => toggleBodyView(item.id)}
                      index={index}
                    >
                      <View style={styles.scheduleTodoItem}>
                        <View
                          style={[
                            styles.schedulebox1,
                            item.hours == null &&
                              item.minutes == null &&
                              styles.scheduleboxOveride,
                          ]}
                        >
                          {item.status && (
                            <View style={styles.greenRing}>
                              <FontAwesome
                                name="check-circle"
                                size={20}
                                color="green"
                              />
                            </View>
                          )}
                          <Text style={styles.todoTitle}>{item.title}</Text>
                          <Text
                            style={styles.todoBody}
                            numberOfLines={
                              selectedItemId === item.id && viewBody ? 100 : 2
                            }
                          >
                            {item.body}
                          </Text>
                        </View>

                        {(item.hours !== null || item.minutes !== null) && (
                          <View style={styles.schedulebox2}>
                            <Text style={styles.dateText}>Duration</Text>
                            <Text style={styles.dateText}>Hours &</Text>
                            <Text style={styles.dateText}>Minutes</Text>
                            <Text style={styles.timeNumber}>
                              {item.hours ? item.hours : "0"} :{" "}
                              {item.minutes ? item.minutes : "00"}
                            </Text>
                          </View>
                        )}
                      </View>
                      {showcheckbox && (
                        <TouchableOpacity
                          style={styles.checkboxContainer}
                          onPress={() => toggleItemSelection(item.id, index)}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              checkedItems.includes(item.id) &&
                                styles.checkboxChecked,
                            ]}
                          >
                            {checkedItems.includes(item.id) && (
                              <Feather name="check" size={16} color="white" />
                            )}
                          </View>
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.emptyListText}>No items to display</Text>
                )}
              </ScrollView>
            )}
            {/* end today sachedule  */}
            {/* the tomorrow sachedule will be here */}
            {showTomorrowSchedule && (
              <ScrollView
                style={styles.shedulesWindow}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollViewItems}
              >
                {dailySchedule.length > 0 && (
                  <View style={styles.myItem}>
                    <View>
                      <Text style={styles.my}>Getting Active</Text>
                      <Text style={styles.my}>Tomorrow</Text>
                    </View>
                    <Text style={styles.mylength}>{dailySchedule.length}</Text>
                  </View>
                )}

                {dailySchedule.length > 0 ? (
                  dailySchedule.map((item, index) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.todoItem}
                      onPress={() => toggleBodyView(item.id)}
                      index={index}
                    >
                      <View style={styles.scheduleTodoItem}>
                        <View
                          style={[
                            styles.schedulebox1,
                            item.hours == null &&
                              item.minutes == null &&
                              styles.scheduleboxOveride,
                          ]}
                        >
                          <Text style={styles.todoTitle}>{item.title}</Text>
                          <Text
                            style={styles.todoBody}
                            numberOfLines={
                              selectedItemId === item.id && viewBody ? 100 : 2
                            }
                          >
                            {item.body}
                          </Text>
                        </View>

                        {(item.hours !== null || item.minutes !== null) && (
                          <View style={styles.schedulebox2}>
                            <Text style={styles.dateText}>Duration</Text>
                            <Text style={styles.dateText}>Hours &</Text>
                            <Text style={styles.dateText}>Minutes</Text>
                            <Text style={styles.timeNumber}>
                              {item.hours ? item.hours : "0"} :{" "}
                              {item.minutes ? item.minutes : "00"}
                            </Text>
                          </View>
                        )}
                      </View>
                      {showcheckbox && (
                        <TouchableOpacity
                          style={styles.checkboxContainer}
                          onPress={() => toggleItemSelection(item.id, index)}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              checkedItems.includes(item.id) &&
                                styles.checkboxChecked,
                            ]}
                          >
                            {checkedItems.includes(item.id) && (
                              <Feather name="check" size={16} color="white" />
                            )}
                          </View>
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.emptyListText}>No items to display</Text>
                )}
              </ScrollView>
            )}
            {/* end tomorrow sachedule  */}
            {/* the older sachedule will be here */}
            {showOlderSchedule && (
              <ScrollView
                style={styles.shedulesWindow}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollViewItems}
              >
                {dailySchedule.length > 0 && (
                  <View style={styles.myItem}>
                    <View>
                      <Text style={styles.my}>Past Daily</Text>
                      <Text style={styles.my}>Schedules</Text>
                    </View>
                    <Text style={styles.mylength}>
                      {weeklyAndOlderSchedule.length}
                    </Text>
                  </View>
                )}

                {/* olderSchedule */}
                {weeklyAndOlderSchedule.length > 0 ? (
                  weeklyAndOlderSchedule.map((item, index) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.todoItem}
                      onPress={() => toggleBodyView(item.id)}
                      index={index}
                    >
                      <View style={styles.scheduleTodoItem}>
                        <View
                          style={[
                            styles.schedulebox1,
                            item.hours == null &&
                              item.minutes == null &&
                              styles.scheduleboxOveride,
                          ]}
                        >
                          {item.day && (
                            <Text style={styles.dateText}>
                              {item.day + "    "}
                            </Text>
                          )}

                          {item.status && (
                            <View style={styles.greenRing}>
                              <FontAwesome
                                name="check-circle"
                                size={20}
                                color="green"
                              />
                            </View>
                          )}
                          <Text style={styles.todoTitle}>{item.title}</Text>
                          <Text
                            style={styles.todoBody}
                            numberOfLines={
                              selectedItemId === item.id && viewBody ? 100 : 2
                            }
                          >
                            {item.body}
                          </Text>
                        </View>

                        {(item.hours !== null || item.minutes !== null) && (
                          <View style={styles.schedulebox2}>
                            <Text style={styles.dateText}>Duration</Text>
                            <Text style={styles.dateText}>Hours &</Text>
                            <Text style={styles.dateText}>Minutes</Text>
                            <Text style={styles.timeNumber}>
                              {item.hours ? item.hours : "0"} :{" "}
                              {item.minutes ? item.minutes : "00"}
                            </Text>
                          </View>
                        )}
                      </View>

                      {showcheckbox && (
                        <TouchableOpacity
                          style={styles.checkboxContainer}
                          onPress={() => toggleItemSelection(item.id, index)}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              checkedItems.includes(item.id) &&
                                styles.checkboxChecked,
                            ]}
                          >
                            {checkedItems.includes(item.id) && (
                              <Feather name="check" size={16} color="white" />
                            )}
                          </View>
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.emptyListText}>No items to display</Text>
                )}
              </ScrollView>
            )}
            {/* end older sachedule  */}
            {/* the weekly sachedule will be here */}
            {showWeeklySchedule && (
              <ScrollView
                style={styles.shedulesWindow}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollViewItems}
              >
                {dailySchedule.length > 0 && (
                  <View style={styles.myItem}>
                    <View>
                      <Text style={styles.my}>My Schedule</Text>
                      <Text style={styles.my}>For This Day</Text>
                    </View>
                    <Text style={styles.mylength}>
                      {weeklyAndOlderSchedule.length}
                    </Text>
                  </View>
                )}

                {/*weeklyScheduleDataToDisplay */}
                {weeklyAndOlderSchedule.length > 0 ? (
                  weeklyAndOlderSchedule.map((item, index) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.todoItem}
                      onPress={() => toggleBodyView(item.id)}
                      index={index}
                    >
                      <View style={styles.scheduleTodoItem}>
                        <View
                          style={[
                            styles.schedulebox1,
                            item.hours == null &&
                              item.minutes == null &&
                              styles.scheduleboxOveride,
                          ]}
                        >
                          <Text style={styles.todoTitle}>{item.title}</Text>
                          <Text
                            style={styles.todoBody}
                            numberOfLines={
                              selectedItemId === item.id && viewBody ? 100 : 2
                            }
                          >
                            {item.body}
                          </Text>
                        </View>

                        {(item.hours !== null || item.minutes !== null) && (
                          <View style={styles.schedulebox2}>
                            <Text style={styles.dateText}>Duration</Text>
                            <Text style={styles.dateText}>Hours &</Text>
                            <Text style={styles.dateText}>Minutes</Text>
                            <Text style={styles.timeNumber}>
                              {item.hours ? item.hours : "0"} :{" "}
                              {item.minutes ? item.minutes : "00"}
                            </Text>
                          </View>
                        )}
                      </View>
                      {showcheckbox && (
                        <TouchableOpacity
                          style={styles.checkboxContainer}
                          onPress={() => toggleItemSelection(item.id, index)}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              checkedItems.includes(item.id) &&
                                styles.checkboxChecked,
                            ]}
                          >
                            {checkedItems.includes(item.id) && (
                              <Feather name="check" size={16} color="white" />
                            )}
                          </View>
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.emptyListText}>No items to display</Text>
                )}
              </ScrollView>
            )}
          </View>
        )}
        {showJournal && (
          <View style={styles.viewB}>
            <ScrollView
              style={styles.todoListContainer}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollViewItems}
            >
              {dailySchedule.length > 0 && (
                <View style={styles.myItem}>
                  <View>
                    <Text style={styles.my}>My</Text>
                    <Text style={styles.my}>Journal</Text>
                  </View>
                  <Text style={styles.mylength}>{journalsamples.length}</Text>
                </View>
              )}
              {/*fetchedJournals*/}
              {journalsamples.length > 0 ? (
                journalsamples.map((item, index) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.todoItem}
                    onPress={() => toggleBodyView(item.id)}
                    index={index}
                  >
                    <View style={styles.todoItemContent}>
                      {item.day && (
                        <Text style={styles.dateText}>
                          {item.day}{" "}
                          {item.class === "ai_generated" && (
                            <Text>
                              {"     "}
                              <Text style={styles.dateText}>by: </Text>
                              <Text style={{ color: "black" }}>haalu</Text>
                            </Text>
                          )}
                        </Text>
                      )}
                      {item.reference && (
                        <Text>
                          <Text style={styles.dateText}>Reference: </Text>
                          <Text style={styles.refrenceTitle}>
                            {item.reference}
                          </Text>
                        </Text>
                      )}
                      <Text style={styles.todoTitle}>{item.title}</Text>
                      <Text
                        style={styles.todoBody}
                        numberOfLines={
                          selectedItemId === item.id && viewBody ? 100 : 2
                        }
                      >
                        {item.body}
                      </Text>
                    </View>
                    {showcheckbox && (
                      <TouchableOpacity
                        style={styles.checkboxContainer}
                        onPress={() => toggleItemSelection(item.id, index)}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            checkedItems.includes(item.id) &&
                              styles.checkboxChecked,
                          ]}
                        >
                          {checkedItems.includes(item.id) && (
                            <Feather name="check" size={16} color="white" />
                          )}
                        </View>
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.emptyListText}>No items to display</Text>
              )}
            </ScrollView>
          </View>
        )}
        {showNotes && (
          <View style={styles.viewB}>
            {/* <Text style={styles.category}>My Notes</Text> */}
            <ScrollView
              style={styles.todoListContainer}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollViewItems}
            >
              {dailySchedule.length > 0 && (
                <View style={styles.myItem}>
                  <View>
                    <Text style={styles.my}>My</Text>
                    <Text style={styles.my}>Notes</Text>
                  </View>
                  <Text style={styles.mylength}>{notesSample.length}</Text>
                </View>
              )}
              {/* fetchedNotes*/}
              {notesSample.length > 0 ? (
                notesSample.map((item, index) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.todoItem}
                    onPress={() => toggleBodyView(item.id)}
                    index={index}
                  >
                    <View style={styles.todoItemContent}>
                      {item.day && (
                        <Text style={styles.dateText}>
                          {item.day}{" "}
                          {item.class === "ai_generated" && (
                            <Text>
                              {" "}
                              <Text style={styles.dateText}>by: </Text>
                              <Text style={{ color: "black" }}>haalu</Text>
                            </Text>
                          )}
                        </Text>
                      )}
                      {item.reference && (
                        <Text>
                          <Text style={styles.dateText}>Reference: </Text>
                          <Text style={styles.refrenceTitle}>
                            {item.reference}
                          </Text>
                        </Text>
                      )}
                      <Text style={styles.todoTitle}>{item.title}</Text>
                      <Text
                        style={styles.todoBody}
                        numberOfLines={
                          selectedItemId === item.id && viewBody ? 100 : 2
                        }
                      >
                        {item.body}
                      </Text>
                    </View>
                    {showcheckbox && (
                      <TouchableOpacity
                        style={styles.checkboxContainer}
                        onPress={() => toggleItemSelection(item.id, index)}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            checkedItems.includes(item.id) &&
                              styles.checkboxChecked,
                          ]}
                        >
                          {checkedItems.includes(item.id) && (
                            <Feather name="check" size={16} color="white" />
                          )}
                        </View>
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.emptyListText}>No items to display</Text>
              )}
            </ScrollView>
          </View>
        )}
      </View>

      <View style={styles.bottomView}>
        {/*
        {!checkBoxMode && (
          <View style={styles.section2}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              <TouchableOpacity
                style={[
                  styles.navButton,
                  activeCategory === "schedule" && styles.navButtonActive,
                ]}
                onPress={enableSchedules}
              >
                <Text
                  style={[
                    styles.navButtonText,
                    activeCategory === "schedule" && styles.navButtonTextActive,
                  ]}
                >
                  My Schedule
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.navButton,
                  activeCategory === "journals" && styles.navButtonActive,
                ]}
                onPress={fetchJournals}
              >
                <Text
                  style={[
                    styles.navButtonText,
                    activeCategory === "journals" && styles.navButtonTextActive,
                  ]}
                >
                  My Journal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.navButton,
                  activeCategory === "notes" && styles.navButtonActive,
                ]}
                onPress={fetchNotes}
              >
                <Text
                  style={[
                    styles.navButtonText,
                    activeCategory === "notes" && styles.navButtonTextActive,
                  ]}
                >
                  My Notes
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )} */}

        <View style={styles.section3}>
          {checkBoxMode && (
            <ScrollView
              style={styles.div1}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.scrollContainer}
            >
              <TouchableOpacity
                style={styles.closeButton}
                onPress={cancelCheckBoxMode}
              >
                <Feather name="x" size={24} color="black" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.trashButton}
                onPress={deleteFromDB}
              >
                <Feather name="trash-2" size={24} color="black" />
              </TouchableOpacity>

              {category == "schedule" && (
                <TouchableOpacity
                  style={styles.outlineButton}
                  onPress={handleMarkAsComplete}
                >
                  <Text style={styles.outlineButtonText}>Mark Completed</Text>
                </TouchableOpacity>
              )}

              {category !== "schedule" && (
                <TouchableOpacity
                  style={styles.outlineButton}
                  onPress={editWithText}
                >
                  <Text style={styles.outlineButtonText}>Text Edit</Text>
                </TouchableOpacity>
              )}
              {category !== "schedule" && (
                <TouchableOpacity
                  style={styles.outlineButton}
                  onPress={handleCustomize}
                >
                  <Text style={styles.outlineButtonText}>Voice Customize</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          )}
          {normalMode && ( // Only display div2 if normalMode is true
            <ScrollView
              style={styles.div2}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.scrollContainer}
            >
              {category && (
                <TouchableOpacity
                  onPress={enableOptionsMode}
                  style={styles.threeDotsButton}
                >
                  <Feather name="more-vertical" size={36} color="white" />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={startRecording}
                style={styles.micButton}
              >
                <Feather name="mic" size={36} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.navButton,
                  activeCategory === "schedule" && styles.navButtonActive,
                ]}
                onPress={enableSchedules}
              >
                <Text
                  style={[
                    styles.navButtonText,
                    activeCategory === "schedule" && styles.navButtonTextActive,
                  ]}
                >
                  My Schedule
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.navButton,
                  activeCategory === "journals" && styles.navButtonActive,
                ]}
                onPress={fetchJournals}
              >
                <Text
                  style={[
                    styles.navButtonText,
                    activeCategory === "journals" && styles.navButtonTextActive,
                  ]}
                >
                  My Journal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.navButton,
                  activeCategory === "notes" && styles.navButtonActive,
                ]}
                onPress={fetchNotes}
              >
                <Text
                  style={[
                    styles.navButtonText,
                    activeCategory === "notes" && styles.navButtonTextActive,
                  ]}
                >
                  My Notes
                </Text>
              </TouchableOpacity>
            </ScrollView>
          )}
          {isRecording && (
            <View style={styles.div3}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={cancelRecording}
              >
                <Feather name="x" size={24} color="black" />
              </TouchableOpacity>
              <View style={styles.timerWindow}>
                <Text style={styles.timer}>
                  {minutes} : {seconds}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={sendRecording}
              >
                <Feather name="send" size={24} color="green" />
              </TouchableOpacity>
            </View>
          )}
          {optionsMode && (
            <View style={styles.div4}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={cancelOptionsMode}
              >
                <Feather name="x" size={24} color="black" />
              </TouchableOpacity>
              {category !== "schedule" && (
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={enableTypeMode}
                >
                  <Text style={styles.buttonText}>type Mode</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.iconButton}
                onPress={enableCheckBoxMode}
              >
                <Text style={styles.buttonText}>More Options </Text>
              </TouchableOpacity>
            </View>
          )}
          <Modal
            visible={typeMode}
            animationType="slide"
            transparent={true}
            onRequestClose={cancelTypeMode}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Text style={styles.formHeader}>{formHeader}</Text>
                  <Text style={styles.formLabel}>Title</Text>
                  <TextInput
                    style={styles.input}
                    value={typedData.title}
                    onChangeText={(text) => handleInputChange("title", text)}
                    placeholder="Enter title"
                  />
                  <Text style={styles.formLabel}>Body</Text>
                  <TextInput
                    style={[styles.input, styles.bodyInput]}
                    value={typedData.body}
                    onChangeText={(text) => handleInputChange("body", text)}
                    placeholder="Enter body text"
                    multiline
                  />
                  <View style={styles.formButtons}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={cancelTypeMode}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.sendButton}
                      onPress={inserOrUpdateWithText}
                    >
                      <Text style={styles.sendButtonText}>Send</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </Modal>
        </View>
      </View>
    </View>
  ) : (
    <View style={styles.loginView}>
      <Text style={styles.loginText}>Please Login</Text>
      <TouchableOpacity
        style={styles.loginButton}
        onPress={() => router.push("/signin")}
      >
        <Text style={styles.logButtonText}>Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "white", //"#E5E4E2",
    padding: 0,
    margin: 0,
    height: "100%",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  section1: {
    width: "100%",
    height: "85%",
    flexDirection: "column",
  },
  brandView: {
    width: "100%",
    flex: 1,
    alignItems: "center",
  },
  brandAi: {
    marginTop: "20%",
    fontSize: 40,
    fontWeight: 600,
    color: "#353935",
  },
  paraa: {
    fontSize: 25,
    fontWeight: 500,
    marginTop: 5,
    color: "grey",
  },
  parab: {
    fontSize: 15,
    fontWeight: 500,
    marginTop: 3,
    marginBottom: "60%",
  },

  bottomView: {
    height: "15%",
    width: "100%",
    backgroundColor: "#353935", //"#D3D3D3", //"#ddd",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 5,
  },
  section2: {
    height: "50%",
    width: "100%",
    padding: 0,
    marginBottom: 2,
    justifyContent: "center",
  },
  section3: {
    height: "",
    width: "100%",
    backgroundColor: "",
    marginBottom: 10,
    display: "flex",
    flexDirection: "column",
  },
  scrollViewItems: {
    width: "100%",
    alignItems: "center", // Horizontally centers children
  },
  scheduleOptionsContainer: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 1,
  },
  scheduleOption: {
    paddingVertical: 0,
    paddingHorizontal: 17,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 22,
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#353935",
  },

  scheduleOptionActive: {
    backgroundColor: "#4d545b", //"#007AFF", // iOS blue color
    borderColor: "#4d545b",
  },
  scheduleOptionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#333333",
  },
  scheduleOptionTextActive: {
    color: "#ffffff",
    fontWeight: "700",
  },
  shedulesWindow: {
    height: "87%",
    width: "100%",
  },
  scheduleItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#999",
    marginBottom: 10,
    padding: 0,
  },
  durationBox: {
    width: "25%",
    backgroundColor: "grey",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#999",
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  scheduleItemContent: {
    width: "75%",
    paddingLeft: 10,
  },
  durationTime: {
    fontSize: 14,
    color: "#fff",
    fontWeight: "bold",
  },
  todoTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginTop: 1,
    marginBottom: 4,
  },
  completed: {
    color: "green",
    fontSize: 13,
  },
  todoBody: {
    fontSize: 17,
    color: "#666",
    lineHeight: 22,
  },
  div1: {
    width: "100%",

    //borderWidth: 1,
    //borderColor: "#999",
    marginBottom: 10,
    padding: 0,
  },
  div2: {
    width: "100%",
    //borderWidth: 2,
    //borderColor: "#ddd",
    marginBottom: 8,
  },
  div3: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 0,
    paddingHorizontal: 20,
  },
  timerWindow: {
    backgroundColor: "white",
    width: "50%",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 7,
    borderRadius: 22,
  },
  timer: {
    fontSize: 23,
  },
  div4: {
    width: "100%",
    backgroundColor: "", //"#fff",
    borderRadius: 22,
    //borderWidth: 1,
    borderColor: "", //"#333",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  threeDotsButton: {
    marginRight: 20,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  micButton: {
    marginRight: 20,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  messageText: {
    fontSize: 16,
    color: "#333",
  },
  iconButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginRight: 15,
    borderWidth: 2,
    borderColor: "white",
    minWidth: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 14,
    fontWeight: 500,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 15,
    padding: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  bodyInput: {
    height: 130,
    textAlignVertical: "top",
  },
  formButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#353935",
  },
  sendButton: {
    paddingVertical: 10,
    paddingHorizontal: 23,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#353935",
  },
  cancelButtonText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  sendButtonText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    backgroundColor: "#fff",
    marginTop: "25%",
    borderRadius: 8,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  horizontalScrollContent: {
    alignItems: "center",
    paddingHorizontal: 2,
  },
  navButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginRight: 15,
    borderWidth: 2,
    borderColor: "white",
    minWidth: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  navButtonActive: {
    backgroundColor: "white", //"#007AFF", // iOS blue color to match schedule buttons
    borderColor: "white",
    //shadowColor: "#007AFF",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  navButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: 500,
  },
  navButtonTextActive: {
    color: "#353935",
    fontWeight: "700",
  },
  viewA: {
    flex: 1,
    width: "100%",
    //display: "flex",
    // flexDirection: "column",
    // justifyContent: "center",
    //alignItems: "center",
  },
  weekDays: {
    height: "8%",
    backgroundColor: "white",
    paddingLeft: 9,
  },
  viewB: {
    flex: 1,
    width: "100%",
  },

  todoListContainer: {
    flex: 1,
    padding: 0,
  },
  todoItemContent: {
    width: "100%",
  },
  scheduleTodoItem: {
    width: "100%",
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  schedulebox1: {
    maxWidth: "70%",
  },
  scheduleboxOveride: {
    maxWidth: "100%",
  },
  schedulebox2: {
    width: "",
  },
  todoItem: {
    backgroundColor: "#ffffff",
    width: "94%",
    padding: 10,
    borderRadius: 12,
    marginTop: 5,
    // iOS Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 9,
    // Android Shadow
    elevation: 6,
  },
  checkboxContainer: {
    position: "absolute",
    right: 16,
    top: "50%",
    transform: [{ translateY: -12 }], // Adjust this value to half of the element’s height
    zIndex: 1, // Ensure it appears above other content
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 4,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#333",
    borderColor: "#333",
  },
  emptyListText: {
    textAlign: "center",
    fontSize: 16,
    color: "#999",
    marginTop: 20,
    fontStyle: "",
  },
  category: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  optionsCheckbox: {
    justifyContent: "center",
    alignItems: "center",
  },
  closeButton: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    margin: 4,
    marginHorizontal: 8,
    marginVertical: 3,
  },
  trashButton: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    margin: 4,
  },
  outlineButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "white",
    justifyContent: "center",
    alignItems: "center",
    margin: 4,
    minWidth: 100,
  },
  outlineButtonText: {
    fontSize: 14,
    color: "white",
    fontWeight: "500",
  },
  formHeader: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 10,
  },
  dateText: {
    fontSize: 12,
    color: "#aaa", // Light gray color for less visibility
    fontStyle: "",
    marginBottom: 3,
  },
  timeNumber: {
    fontSize: 25,
    fontWeight: 400,
    color: "grey",
  },
  refrenceTitle: {
    color: "#666",
  },
  greenRing: {
    marginVertical: 3,
  },
  // styles of the second screen
  loginView: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    padding: 20,
    justifyContent: "center",
    backgroundColor: "white",
  },
  loginText: {
    fontSize: 20,
    fontWeight: 400,
    margin: 20,
  },

  loginButton: {
    width: "50%",
    marginTop: 30,
    marginBottom: 10,
    borderWidth: 2,
    padding: 5,
    borderRadius: 22,
    alignItems: "center",
    backgroundColor: "black",
  },
  logButtonText: {
    fontSize: 20,
    color: "white",
  },
  myItem: {
    display: "flex",
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    padding: 13,
  },
  my: {
    fontSize: 40,
    fontWeight: 500,
  },
  mylength: {
    fontSize: 90,
    fontWeight: 500,
    color: "grey",
    marginRight: 10,
  },
});
