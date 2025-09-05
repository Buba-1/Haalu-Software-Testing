import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { ScrollView } from "react-native-gesture-handler";

const AboutApp = () => {
  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.minimal}
        contentContainerStyle={styles.viewContent}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      >
        <Text style={styles.heading}>
          How to use my haalu Assistant
        </Text>
        <Text style={[styles.textdetails1, styles.centering]}>
          First get to know what your haalu assistant can do for you.
        </Text>

        <View style={styles.rectangle}>
          <Text style={styles.number}>1.</Text>
          <View style={styles.body}>
            <Text style={styles.textdetails1}>
              You can use your voice to instruct it to add to your schedule,
              your journal or to your Notes, then give it what you want to add
            </Text>
          </View>
        </View>
        <View style={styles.rectangle}>
          <Text style={styles.number}>2.</Text>
          <View style={styles.body}>
            <Text style={styles.textdetails1}>
              You should include in your instructions whether to add to your
              schedule, your journal or to your Notes, else it won't process
              your instructions. Example: " add to my schedule On sunday i will
              go to the beach "
            </Text>
          </View>
        </View>
        <View style={styles.rectangle}>
          <Text style={styles.number}>3.</Text>
          <View style={styles.body}>
            <Text style={styles.textdetails1}>
              You have the option to indicate at the start or at the ending of
              your instruction Example: " add this to my Journal, Life is good,
              I am making so much progress" or " Life is good, I am making so
              much progress, add this to my Journal", any options that favours
              you among the two options works.
            </Text>
          </View>
        </View>
        <Text style={[styles.textdetails1, styles.centering]}>
          Understand how to use the haalu screen buttons
        </Text>
        <View style={styles.box}>
          <Image
            source={require("../assets/haaluimages/usage.png")}
            style={styles.image}
          />
          <Text style={styles.textdetails1}>
            Scroll Left or Right to have access to the{" "}
            <Text style={styles.textdetails2}>
              Options, Micro Phone, Your Schedule, Your Journals, your Notes
            </Text>
          </Text>
        </View>
        <View style={styles.box}>
          <Image
            source={require("../assets/haaluimages/recording.png")}
            style={styles.image}
          />
          <Text style={styles.textdetails1}>
            this shows up when haalu is litening to you, You the option to{" "}
            <Text style={styles.textdetails2}>Cancel </Text>or{" "}
            <Text style={styles.textdetails2}>Send</Text>
          </Text>
        </View>
        <View style={styles.box}>
          <Image
            source={require("../assets/haaluimages/haaluoptions.png")}
            style={styles.image}
          />
          <Text style={styles.textdetails1}>
            You will see this when you click on the 3 dots options{" "}
          </Text>
          <Text style={styles.textdetails1}>
            To cancel use the{" "}
            <Text style={styles.textdetails2}>"X" button</Text>
          </Text>
          <Text style={styles.textdetails1}>
            To add to your <Text style={styles.textdetails2}>Journal</Text> or{" "}
            <Text style={styles.textdetails2}>Notes</Text> by manually typing
            use the option{" "}
            <Text style={styles.textdetails2}>" Type Mode "</Text>
          </Text>
          <Text style={styles.textdetails1}>
            To see other options like Edit, Delete and many more click on the{" "}
            <Text style={styles.textdetails2}>"More Options" button</Text>
          </Text>
        </View>
        <View style={styles.box}>
          <Image
            source={require("../assets/haaluimages/checkboxmode.png")}
            style={styles.image}
          />
          <Text style={styles.textdetails1}>
            this shows up when you click on " More Options"
          </Text>
          <Text style={styles.textdetails1}>
            1. To get started check onr or multiple{" "}
            <Text style={styles.textdetails2}>CheckBoxes</Text>
          </Text>
          <Text style={styles.textdetails1}>
            2. To delete click on{" "}
            <Text style={styles.textdetails2}>Delete</Text>
          </Text>
          <Text style={styles.textdetails1}>
            3. To edit by typing click on{" "}
            <Text style={styles.textdetails2}>Text Edit</Text>
          </Text>
          <Text style={styles.textdetails1}>
            4. To edit by asking haalu to make the changes click on{" "}
            <Text style={styles.textdetails2}>Voice Customise</Text> then give
            your instructions on what needs to be changed
          </Text>
          <Text style={styles.textdetails1}>
            5. Note that you can only Edit{" "}
            <Text style={styles.textdetails2}>Journals</Text> and{" "}
            <Text style={styles.textdetails2}>Notes</Text>
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  minimal: {
    flex: 1,
    width: "100%",
    rowGap: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  viewContent: {
    padding: 20,
    rowGap: 16,
  },

  box: {
    width: "100%",
    padding: 6,
    borderRadius: 10,
    borderWidth:1,
    borderColor:"lightgrey",
    marginBottom:20,
  },
  image: {
    width: "100%", // or a specific width like 300
    resizeMode: "contain", // prevents zoom/crop
    borderRadius: 22,
    marginBottom: 12,
  },
  textdetails1: {
    color: "grey",
    fontSize: 20,
  },
  centering:{
    textAlign:"center",
    marginTop:80,
    fontWeight:500,
    fontSize:30,
    color:"black"
  },
  textdetails2: {
    color: "black",
    fontSize: 25,
  },
  rectangle:{
    width:"100%",
    flexDirection:"row",
    justifyContent:"space-between"
  },
  body:{
    width:"85%"
  },
  number:{
    fontSize:60,
    color:"grey",
  }
});

export default AboutApp;
