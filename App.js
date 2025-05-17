import * as React from 'react';
import { Button, View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import { CurrentRenderContext, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DeviceEventEmitter } from 'react-native';


function Score(props) {
  // This is the component that asks everyone if they got their bid and computes the score
  const [numTimesScored, setNumTimesScored] = React.useState(0);

  const isWinner = () => {
    // Function of the Score component that runs the calculations for when someone correctly guesses their bid.
    setNumTimesScored(numTimesScored + 1);
    let bid = props.bids[props.currentPlayerIndex];
    props.calculateScore(bid, props.currentPlayerIndex);
    // Tells other components that the turn is over
    props.turnEnds();
    if (numTimesScored == props.players.length - 1) {
      // Tells other components that the hand is over
      props.handleIsNextHand(true);
      props.handEnds("score");
      // resets variables for the next hand
      setNumTimesScored(0);
      const emptyBids = [];
      for (let i = 0; i < props.players.length; i++) {
        emptyBids.push(0);
      }
      props.setBids(emptyBids);
    }
  }

  const isLoser = () => {
    // Function of the Score component that runs the calculations for when someone incorrectly guesses their bid. 
    setNumTimesScored(numTimesScored + 1);
    // Tells other components that the turn is over
    props.turnEnds();
    if (numTimesScored == props.players.length - 1) {
      // Tells other components that the hand is over
      props.handleIsNextHand(true);
      props.handEnds("score");
      // resets variables for the next hand
      setNumTimesScored(0);
      const emptyBids = [];
      for (let i = 0; i < props.players.length; i++) {
        emptyBids.push(0);
      }
      props.setBids(emptyBids);
    }
  }

  // returns what will be rendered
  return(
    <View>
      {(props.bids[props.currentPlayerIndex] > 1 || props.bids[props.currentPlayerIndex] == 0) &&
      <Text style={{ fontSize: 35, textAlign: 'center', marginBottom: 60, marginTop: 40 }}>{props.players[props.currentPlayerIndex]}: {props.bids[props.currentPlayerIndex]} tricks?</Text>
      }
      {props.bids[props.currentPlayerIndex] == 1 &&
      <Text style={{ fontSize: 35, textAlign: 'center', marginBottom: 60, marginTop: 40 }}>{props.players[props.currentPlayerIndex]}: {props.bids[props.currentPlayerIndex]} trick?</Text>
      }
      <View style={{flexDirection: 'row', height: 100, justifyContent: 'space-between',}}>
        <View style={{ flex: 1, marginRight: 20 }}>
          <Button 
          title="Loser" 
          color={'red'}
          onPress={isLoser}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 20 }}>
          <Button 
          title="Winner" 
          color={'green'}
          onPress={isWinner}
          />
        </View>
      </View>
    </View>
  )
}

function Turn(props) {
  // This is the component that gets and tracks the bid for each turn
  const [text, setText] = React.useState("");

  const processBid = () => {
    // Gets the current text from the input field and converts it to a number that we can work with
    let bid = Math.abs(parseInt(text));
    // Validates that the bid complies with the rules if it's the last players turn
    if (props.currentPlayerIndex == props.dealerIndex) {
      if (bid + props.currentBids == props.numCards) {
        alert("The total number of bids may not equal the number of cards in the hand.");
        setText("");
        return
      }
      // If the bid is a number, proceed with logic, otherwise do nothing until a valid bid is entered
      else if (!isNaN(bid)) {
        props.updateBids(bid);
        props.turnEnds();
        setText("");
        props.handleIsNextHand(false);
        return
      }
      else {
        alert("Please enter a valid bid.");
        setText("");
        return
      }
    }
    // If the bid was valid, pass the bids to other components and tell them the turn is over
    if (!isNaN(bid)) {
      props.updateBids(bid);
      props.turnEnds();
      setText("");
    }
    else {
      alert("Please enter a valid bid.");
      setText("");
      return
    }
  }

  

  return (
    <View>
      <View style={{flexDirection: 'row'}}>
        <Text style={{ fontSize: 35, textAlign: 'center', marginBottom: 20, marginTop: 20}}>{props.players[props.currentPlayerIndex]}'s bid: </Text>
        <TextInput 
              onChangeText={ setText } 
              onSubmitEditing={ processBid }
              keyboardType="number-pad" 
              blurOnSubmit={false}
              style={{ borderWidth: 1, marginTop: 20, height: 60, width: 60, fontSize: 35, padding: 10, autoComplete: 'off', textAlign: 'center'}}
              value={text}
              >
        </TextInput>
      </View>
        <Text style={{ fontSize: 31, textAlign: 'center', marginTop: 20 }}>Current Bids: {props.currentBids} / {props.numCards}</Text>
    </View>
  )
}

function Hand(props) {
  const numCards = props.game[props.handNumber];
  const [turnNumber, setTurnNumber] = React.useState(0);
  const [currentBids, setCurrentBids] = React.useState(0);
  const [isNextHand, setIsNextHand] = React.useState(true);

  const turnEnds = () => {
    if (turnNumber < props.players.length - 1) {
      setTurnNumber(turnNumber + 1);
      // Ensures turns are cyclical and start back over with the first player
      props.setCurrentPlayerIndex(props.currentPlayerIndex < props.players.length - 1 ? props.currentPlayerIndex + 1 : 0);
    }
    else {
      //  resets variables for start of a new turn
      setTurnNumber(0);
      props.handEnds("turn");
      setCurrentBids(0);
    }
  }

  const handleIsNextHand = (val) => {
    // tells other components that the hand is over
    setIsNextHand(val);
  }

  const updateBids = (bid) => {
    // gets info from other components and updates bids
    setCurrentBids(currentBids + bid);
    trackBids(bid, props.currentPlayerIndex);
  }

  const trackBids = (bid, idx) => {
    // sets the bid numbers with the info received from the other components
    let newBids = props.bids;
    for (let i = 0; i < props.players.length; i++) {
      if (i == idx){
        newBids[i] = bid;
      }
    }
    props.setBids(newBids);
  }


  return (
    <View>
      {isNextHand &&
      <View>
        <Text style={{ fontSize: 40, textAlign: 'center', marginBottom: 20, }}>{props.players[props.dealerIndex]}, deal {numCards}</Text>
        <View style={{borderWidth: 1}}></View>
        </View>
        }
        {props.isHandInProgress &&
        <Turn 
        handNumber={props.handNumber} 
        numCards={numCards} 
        turnNumber={turnNumber} 
        turnEnds={turnEnds} 
        players={props.players} 
        dealerIndex={props.dealerIndex} 
        currentBids={currentBids} 
        bids={props.bids}
        setBids={props.setBids}
        updateBids={updateBids} 
        isHandInProgress={props.isHandInProgress}
        startHand={props.startHand}
        calculateScore={props.calculateScore}
        handleIsNextHand={handleIsNextHand}
        currentPlayerIndex={props.currentPlayerIndex}
        setCurrentPlayerIndex={props.setCurrentPlayerIndex}
        />}
        {!props.isHandInProgress &&
        <Score
        handNumber={props.handNumber} 
        numCards={numCards} 
        turnNumber={turnNumber} 
        turnEnds={turnEnds} 
        players={props.players} 
        dealerIndex={props.dealerIndex} 
        currentBids={currentBids} 
        bids={props.bids}
        setBids={props.setBids}
        updateBids={updateBids} 
        isHandInProgress={props.isHandInProgress}
        startHand={props.startHand}
        calculateScore={props.calculateScore}
        handleIsNextHand={handleIsNextHand}
        currentPlayerIndex={props.currentPlayerIndex}
        setCurrentPlayerIndex={props.setCurrentPlayerIndex}
        handEnds={props.handEnds}
        />
        }
      {!isNextHand &&
        <View>
        </View>
      }
    </View>
  )
}

function GameScreen({ navigation, route }) {
  // set state
  const [text, setText] = React.useState("");
  const [numPlayers, setNumPlayers] = React.useState(0);
  const [players, setPlayers] = React.useState([]);
  const [scores, setScores] = React.useState([]);
  const [bids, setBids] = React.useState([]);
  const [playerIndex, setPlayerIndex] = React.useState(0);
  const [isGameStarted, setIsGameStarted] = React.useState(false);
  const [dealerIndex, setDealerIndex] = React.useState(0);
  const [handNumber, setHandNumber] = React.useState(0);
  const [isHandInProgress, setIsHandInProgress] = React.useState(true);
  const [isGameOver, setIsGameOver] = React.useState(false);
  const [currentPlayerIndex, setCurrentPlayerIndex] = React.useState(0);
  
  const game = [8, 7, 6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 7, 8];

  DeviceEventEmitter.addListener("event.scoreEdited", (eventData) => handleScoreEdit(eventData));

  const handleScoreEdit = (data) => {
    let idx = data.editingIndex;
    let score = data.score;
    let tempScores = scores;
    tempScores[idx] = score;
    setScores(tempScores);
  }

  const validatePlayers = () => { 
    // makes sure the number of players is valid
    let num = parseInt(text);
    if ((num < 2 || num > 6) || isNaN(num)) {
      setText("");
      alert("Invalid number of players! Please select between 2 and 6.")
      return
    }
    setNumPlayers(num);
    setText("");
  }

  const createPlayer = () => {
    // gets text from input field and uses it to create a player
    let name = text;
    if (text != "") {
      setPlayerIndex(playerIndex + 1);
      setPlayers((prevPlayers) => ([...prevPlayers, name]));
      setScores((prevScores) => ([...prevScores, 0]));
      setBids((prevBids) => ([...prevBids, 0]));
      setText("");
      if (playerIndex == numPlayers - 1) {
        // starts game once all players are created
        setCurrentPlayerIndex(dealerIndex + 1);
        setIsGameStarted(true);
      }
    }
    else {
      alert("That is not a valid name");
      return
    }
    
  }

  const startHand = () => {
    setIsHandInProgress(true);
  }

  const handEnds = (handType) => {
    // resets things after the hand so that scoring can commence
    let newDealerIndex = 0;
    let tempIndex = 0;
    // if the turn just ended, reset with same positions so that we can score
    if (handType == "turn") {
      setIsHandInProgress(false);
      setCurrentPlayerIndex(dealerIndex < numPlayers ? dealerIndex + 1 : 0);
      tempIndex = dealerIndex < numPlayers ? dealerIndex + 1 : 0;
      if (tempIndex == numPlayers) {
        setCurrentPlayerIndex(0);
      }
    }
    // if scoring is over, reset things with the next hand in mind. 
    else if (handType == "score") {
      if (dealerIndex < numPlayers - 1) {
        setDealerIndex(dealerIndex + 1);
        newDealerIndex = dealerIndex + 1;
      }
      else {
        setDealerIndex(0);
        newDealerIndex = 0;
      }
      setCurrentPlayerIndex(newDealerIndex < numPlayers ? newDealerIndex + 1 : 0);
      tempIndex = newDealerIndex < numPlayers ? newDealerIndex + 1 : 0;
      if (tempIndex == numPlayers) {
        setCurrentPlayerIndex(0);
      }
      if (handNumber < game.length - 1) {
        setHandNumber(handNumber + 1);
      }
      else {
        setIsGameStarted(false);
        setIsGameOver(true);
      }
      startHand();
    }
  
}

const calculateScore = (score, idx) => {
  const newScores = scores.map((item, i) => {
    // updates the scores if someone got their bid
    if (i === idx) {
      return item + score + 10;
    }
    else {
      return item;
    }
  })
  setScores(newScores);
}

  return (
    <View style={{ flex: 1 }}>
        {(numPlayers < 2 || numPlayers > 6) &&
          <View style={{flex: 2, alignItems: 'center', }}>
          <View>
                <Text style={{ fontWeight: 'bold', textAlign: 'center', fontSize: 40, paddingBottom: 30 }}>~Universal~</Text>
            <Text style={{ fontSize: 30, textAlign: 'center' }}>Number of Players:</Text>
            <TextInput 
            onChangeText={ setText } 
            onSubmitEditing={ validatePlayers }
            keyboardType="number-pad" 
            style={{ borderWidth: 1, marginTop: 20, height: 80, fontSize: 30, padding: 10, autoComplete: 'off', textAlign: 'center'}}
            value={text}
            >
            </TextInput>
          </View>
        </View>
        }
        {(numPlayers > 1 && numPlayers < 7) && 
          <View style={{flex: 2, alignItems: 'center', }}>
            {(playerIndex < numPlayers) &&
            <View style={{flex: 2, alignItems: 'center', }}>
              <View>
                <Text style={{ fontWeight: 'bold', textAlign: 'center', fontSize: 40, paddingBottom: 30 }}>~Universal~</Text>
                <Text style={{ fontSize: 30, textAlign: 'center' }}>Player {playerIndex + 1}'s name</Text>
                <TextInput 
                blurOnSubmit={false}
                onChangeText={ setText } 
                onSubmitEditing={ createPlayer }
                style={{ borderWidth: 1, marginTop: 20, height: 80, fontSize: 30, padding: 10, autoComplete: 'off', textAlign: 'center'}}
                value={text}
                >

              </TextInput>
              <Text>Players: {players.join(', ')}</Text>
            </View>
          </View>
          }
          {isGameStarted &&
            <View style={{flex: 2, alignItems: 'center', }}>
              <Hand 
              handNumber={handNumber} 
              handEnds={handEnds} 
              numPlayers={numPlayers} 
              players={players} 
              scores={scores} 
              game={game} 
              dealerIndex={dealerIndex} 
              isHandInProgress={isHandInProgress} 
              calculateScore={calculateScore}
              startHand={startHand}
              bids={bids}
              setBids={setBids}
              currentPlayerIndex={currentPlayerIndex}
              setCurrentPlayerIndex={setCurrentPlayerIndex}
              />
            </View>
          }
          {isGameOver &&
            <View>
              <Text style={{ fontWeight: 'bold', textAlign: 'center', fontSize: 40, paddingBottom: 30 }}>Game over!</Text>
              <Text style={{ fontWeight: 'bold', textAlign: 'center', fontSize: 40, paddingBottom: 30 }}>Tap the Score Card to see the final scores!</Text>
            </View>
          }
          </View>
        }
      <View style={{ flex: 0, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'flex-start',}}>
        <Pressable
          style={ styles.scorecardButton }
          title="View Scorecard"
          onPress={() => navigation.navigate('Scores', {
            numPlayers: numPlayers,
            players: players,
            scores: scores,
            bids: bids,
          })}
          >
            <Text style={ styles.scorecardTest }>View Score Card</Text>
        </Pressable>
        </View>
    </View>
  );
}

function ScoresScreen({ navigation, route }) {
  const { numPlayers, players, scores, bids } = route.params;
  const [isEditing, setIsEditing] = React.useState(false);
  const [editingIndex, setEditingIndex] = React.useState(-1);
  const [text, setText] = React.useState("");

  const rows = [];

  const updateScore = () => {
    let score = parseInt(text);
    DeviceEventEmitter.emit("event.scoreEdited", {score, editingIndex});
    setIsEditing(false);
    navigation.goBack()
  }

  const updateEditing = (idx) => {
    setEditingIndex(idx);
    setIsEditing(true);
  }

  for (let i = 0; i < numPlayers; i++) {
    rows.push(
    <View key={i} style={styles.scoreCardRow}>
      <View style={styles.scoreCardColumn1}>
        <Text onPress={() => {updateEditing(i)}}style={styles.scoreCardText}>{players[i]}</Text>
      </View>
      <View style={styles.scoreCardColumn2}>
        <Text style={styles.scoreCardScore}>{bids[i]}</Text>
      </View>
      <View style={styles.scoreCardColumn3}>
        <Text style={styles.scoreCardScore}>{scores[i]}</Text>
      </View>
    </View>
    )
  }


  return (
    <View style={{ flex: 1}}>
      {isEditing &&
        <View>
        <Text style={{ fontSize: 30, textAlign: 'center' }}>{players[editingIndex]}'s New Score:</Text>
        <TextInput 
        onChangeText={ setText } 
        onSubmitEditing={ updateScore }
        keyboardType="number-pad" 
        style={{ borderWidth: 1, marginTop: 20, height: 80, fontSize: 30, padding: 10, autoComplete: 'off', textAlign: 'center'}}
        value={text}
        placeholder={"Current score: " + scores[editingIndex]}
        ></TextInput>
        </View>
      }
      {!isEditing &&
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 5, marginBottom: 5,}}>
        <View  style={styles.headerRow}>
          <View style={styles.scoreCardColumn1}>
            <Text style={styles.headerText}>Name</Text>
          </View>
          <View style={styles.scoreCardColumn2}>
            <Text style={styles.headerText}>Bid</Text>
          </View>
          <View style={styles.scoreCardColumn3}>
            <Text style={styles.headerText}>Score</Text>
          </View>
        </View>
        {rows}
      </View>
      }
    </View>
  );
}

const Stack = createNativeStackNavigator();

function App() {
  
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Game">
        <Stack.Screen name="Game" component={GameScreen} options={{
          title: 'Universal',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: '#0006bd', 
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}/>
        <Stack.Screen name="Scores" component={ScoresScreen} options={{ 
          title: 'Score Card',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: '#0006bd', 
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// basically the CSS
const styles = StyleSheet.create({
  scorecardButton: {
    flex: 1,
    padding: 10,
    backgroundColor: 'blue',
    borderRadius: 5,
  },
  scorecardTest: {
    fontWeight: 'bold',
    fontSize: 30,
    color: 'white',
    textAlign: 'center',
  },
  scoreCardRow: {
    flex: 6,
    marginHorizontal: 'auto',
    width: 400,
    borderWidth: 1,
    flexDirection: 'row',
  },
  scoreCardColumn1: {
    flex: 4,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreCardColumn2: {
    flex: 2,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreCardColumn3: {
    flex: 3,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRow: {
    flex: 4,
    marginHorizontal: 'auto',
    width: 400,
    borderWidth: 1,
    flexDirection: 'row',
    backgroundColor: 'aqua',
  },
  headerText : { 
    fontSize: 30, 
    fontWeight: 'bold', 
  },
  scoreCardText : { 
    fontSize: 30, 
    fontWeight: 'bold', 
  },
  scoreCardScore : {
    fontSize: 45,
    fontWeight: 'bold',
  }
});

export default App;
