import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { createClient } from "@supabase/supabase-js";
import { Ionicons } from "@expo/vector-icons";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@env";

export default function MyProfile() {
  const router = useRouter();
  const [subscribed, setSubscribed] = useState(false);
  const [nameOfUser, setNameOfUser] = useState("Buba Kareem");
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [userLetter, setUserLetter] = useState("B");

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // Function to get user login status using Supabase
 /* useEffect(() => {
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

        // Get user's full name from metadata
        const fullName =
          data.user.user_metadata?.full_name ||
          data.user.user_metadata?.name ||
          "User";

        // Capitalize the first letter
        const firstLetter = fullName.charAt(0).toUpperCase();
        setNameOfUser(fullName);
        setUserLetter(firstLetter);
        // You can now use fullName and firstLetter wherever needed
        console.log("Full name:", fullName);
        console.log("First letter:", firstLetter);
      }

      // the code for getting the user name and the user names first letter and capitalize the letter will be here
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
  }, []); */

  const getUserStatus = async () => {
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        console.log("User is logged in:", data.session);
        // Update state or perform actions based on user status
        setIsLoggedIn(true);
      } else {
        console.log("User is not logged in");
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    }
  };

  useEffect(() => {
    const checkUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data?.user) {
        console.log("User not logged in, redirecting...");
        router.push("/signin");
      } else {
        console.log("Fetched user:", data);
      }
    };

    checkUser();
  }, []);

  //logou function
  const logoutUser = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Error logging out:", error.message);
      } else {
        console.log("User successfully logged out");
        setIsLoggedIn(false);
        // Perform any additional actions like redirecting or clearing state
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    }
  };

  // Call getUserStatus when the component mounts
  useEffect(() => {
    getUserStatus();
  }, []);

  return isLoggedIn ? (
    <View style={styles.container}>
      <View style={styles.div}>
        <View style={styles.profileRing}>
          <Text style={styles.letter}>{userLetter}</Text>
        </View>
        <View style={styles.userDetails}>
          <Text style={styles.subStatus}>Welcome back</Text>
          <Text style={[styles.subText, styles.nameStyling]}>{nameOfUser}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.button} onPress={logoutUser}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.box}>
        <Text style={styles.subText}>My Subscription</Text>
        <Text style={styles.subStatus}>
          Status:{" "}
          <Text style={subscribed ? styles.active : styles.inactive}>
            {subscribed ? "Active" : "Inactive"}
          </Text>{" "}
        </Text>
      </View>

      {isLoggedIn ? (
        <Text style={styles.privacypolicy}>Welcome youre loggeged in</Text>
      ) : (
        <Text style={styles.privacypolicy}>You're not loggeged in</Text>
      )}

      <TouchableOpacity>
        <Text style={styles.privacypolicy}>Privacy Policy</Text>
      </TouchableOpacity>
      <TouchableOpacity>
        <Text style={styles.privacypolicy}>User Agreement</Text>
      </TouchableOpacity>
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
  container: {
    width: "100%",
    height: "100%",
    padding: 30,
    backgroundColor: "white",
  },
  div: {
    width: "100%",
    display: "flex",
    flexDirection: "row",
    marginTop: 10,
    alignItems: "center",
    columnGap: 20,
    paddingRight: 20,
  },
  userDetails: {
    width: "70%",
  },
  profileRing: {
    backgroundColor: "#f5f7f7",
    padding: 10,
    width: 80,
    height: 80,
    borderRadius: "50%",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  letter: {
    fontSize: 40,
    fontWeight: "bold",
  },
  button: {
    width: "100%",
    marginTop: 30,
    marginBottom: 10,
    borderWidth: 2,
    padding: 5,
    borderRadius: 22,
    alignItems: "center",
    backgroundColor: "black",
  },
  logoutText: {
    fontSize: 20,
    color: "white",
  },
  box: {
    width: "100%",
    marginTop: 40,
    marginBottom: 50,
    padding: 20,
    borderRadius: 10,
    backgroundColor: "#fff", // <-- Needed for Android shadows

    // iOS Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 9,
    // Android Shadow
    elevation: 6,
  },
  subText: {
    fontSize: 22,
    marginBottom: 10,
  },
  subStatus: {
    fontSize: 16,
    color: "grey",
  },

  active: {
    fontWeight: "bold",
    color: "green",
  },
  inactive: {
    fontWeight: "bold",
    color: "red",
  },
  privacypolicy: {
    color: "grey",
    marginTop: 20,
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
});
