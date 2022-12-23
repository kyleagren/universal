import * as React from 'react';
import { Button, View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import { CurrentRenderContext, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';


function Score(props) {
  const [numTimesScored, setNumTimesScored] = React.useState(0);

  const isWinner = () => {
    setNumTimesScored(numTimesScored + 1);
    let bid = props.bids[props.currentPlayerIndex];
    props.calculateScore(bid, props.currentPlayerIndex);
    props.turnEnds();
    if (numTimesScored == props.players.length - 1) {
      props.handleIsNextHand(true);
      props.handEnds("score");
      setNumTimesScored(0);
      const emptyBids = [];
      for (let i = 0; i < props.players.length; i++) {
        emptyBids.push(0);
      }
      props.setBids(emptyBids);
    }
  }

  const isLoser = () => {
    setNumTimesScored(numTimesScored + 1);
    props.turnEnds();
    if (numTimesScored == props.players.length - 1) {
      props.handleIsNextHand(true);
      props.handEnds("score");
      setNumTimesScored(0);
      const emptyBids = [];
      for (let i = 0; i < props.players.length; i++) {
        emptyBids.push(0);
      }
      props.setBids(emptyBids);
    }
  }

  return(
    <View>
      <Text style={{ fontSize: 35, textAlign: 'center', marginBottom: 60, marginTop: 40 }}>{props.players[props.currentPlayerIndex]} bid {props.bids[props.currentPlayerIndex]} tricks.</Text>
      <Text style={{ fontSize: 35, textAlign: 'center', marginBottom: 60, marginTop: 40 }}> Did {props.players[props.currentPlayerIndex]} get their bid?</Text>
      <View style={{flexDirection: 'row', height: 100, justifyContent: 'space-between',}}>
        <View style={{ flex: 1, marginRight: 20 }}>
          <Button 
          title="No" 
          color={'red'}
          onPress={isLoser}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 20 }}>
          <Button 
          title="Yes" 
          color={'green'}
          onPress={isWinner}
          />
        </View>
      </View>
    </View>
  )
}

function Turn(props) {
  const [text, setText] = React.useState("");

  const processBid = () => {
    let bid = parseInt(text);
    if (props.currentPlayerIndex == props.dealerIndex) {
      if (bid + props.currentBids == props.numCards) {
        alert("The total number of bids may not equal the number of cards in the hand.");
        setText("");
        return
      }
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
      <View>
        <Text style={{ fontSize: 35, textAlign: 'center', marginBottom: 20, marginTop: 20}}>{props.players[props.currentPlayerIndex]}'s bid:</Text>
        <TextInput 
              onChangeText={ setText } 
              onSubmitEditing={ processBid }
              keyboardType="number-pad" 
              blurOnSubmit={false}
              style={{ borderWidth: 1, marginTop: 20, height: 80, fontSize: 30, padding: 10, autoComplete: 'off', textAlign: 'center'}}
              value={text}
              placeholder={"Enter bid here:"}
              >
        </TextInput>
        <Text style={{ fontSize: 31, textAlign: 'center', marginTop: 20 }}>Current Bids: {props.currentBids} / {props.numCards}</Text>
      </View>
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
      props.setCurrentPlayerIndex(props.currentPlayerIndex < props.players.length - 1 ? props.currentPlayerIndex + 1 : 0);
    }
    else {
        setTurnNumber(0);
        props.handEnds("turn");
        setCurrentBids(0);
    }
  }

  const handleIsNextHand = (val) => {
    setIsNextHand(val);

  }

  const updateBids = (bid) => {
    setCurrentBids(currentBids + bid);
    trackBids(bid, props.currentPlayerIndex);
  }

  const trackBids = (bid, idx) => {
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
        <Text style={{ fontSize: 40, textAlign: 'center', marginBottom: 20, }}>{props.players[props.dealerIndex]}, deal {numCards} cards.</Text>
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

  const validatePlayers = () => { 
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
    let name = text;
    if (text != "") {
      setPlayerIndex(playerIndex + 1);
      setPlayers((prevPlayers) => ([...prevPlayers, name]));
      setScores((prevScores) => ([...prevScores, 0]));
      setBids((prevBids) => ([...prevBids, 0]));
      setText("");
      if (playerIndex == numPlayers - 1) {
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
    let newDealerIndex = 0;
    let tempIndex = 0;
    if (handType == "turn") {
      setIsHandInProgress(false);
      setCurrentPlayerIndex(dealerIndex < numPlayers ? dealerIndex + 1 : 0);
      tempIndex = dealerIndex < numPlayers ? dealerIndex + 1 : 0;
      if (tempIndex == numPlayers) {
        setCurrentPlayerIndex(0);
      }
    }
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
                <Text style={{ fontWeight: 'bold', textAlign: 'center', fontSize: 40, paddingBottom: 30 }}>Welcome to Universal!</Text>
            <Text style={{ fontSize: 30, textAlign: 'center' }}>How many players are there?</Text>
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
                <Text style={{ fontWeight: 'bold', textAlign: 'center', fontSize: 40, paddingBottom: 30 }}>Welcome to Universal!</Text>
                <Text style={{ fontSize: 30, textAlign: 'center' }}>Enter Player {playerIndex + 1}'s name</Text>
                <TextInput 
                blurOnSubmit={false}
                onChangeText={ setText } 
                onSubmitEditing={ createPlayer }
                style={{ borderWidth: 1, marginTop: 20, height: 80, fontSize: 30, padding: 10, autoComplete: 'off', textAlign: 'center'}}
                value={text}
                >

              </TextInput>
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

  const rows = [];

  for (let i = 0; i < numPlayers; i++) {
    rows.push(
    <View key={i} style={styles.scoreCardRow}>
      <View style={styles.scoreCardColumn1}>
        <Text style={styles.scoreCardText}>{players[i]}</Text>
      </View>
      <View style={styles.scoreCardColumn2}>
        <Text style={styles.scoreCardScore}>{bids[i]}</Text>
      </View>
      <View style={styles.scoreCardColumn2}>
        <Text style={styles.scoreCardScore}>{scores[i]}</Text>
      </View>
    </View>
    )
  }


  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 5, marginBottom: 5,}}>
      <View  style={styles.headerRow}>
        <View style={styles.scoreCardColumn1}>
          <Text style={styles.headerText}>Name</Text>
        </View>
        <View style={styles.scoreCardColumn2}>
          <Text style={styles.headerText}>Bid</Text>
        </View>
        <View style={styles.scoreCardColumn2}>
          <Text style={styles.headerText}>Score</Text>
        </View>
    </View>
      {rows}
    </View>
  );
}

const Stack = createNativeStackNavigator();

function App() {
  
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Game">
        <Stack.Screen name="Game" component={GameScreen}options={{
          title: 'Game',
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
    flex: 3,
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
  headerRow: {
    flex: 4,
    marginHorizontal: 'auto',
    width: 400,
    borderWidth: 1,
    flexDirection: 'row',
    backgroundColor: 'aqua',
  },
  headerText : { 
    fontSize: 40, 
    fontWeight: 'bold', 
  },
  scoreCardText : { 
    fontSize: 40, 
    fontWeight: 'bold', 
  },
  scoreCardScore : {
    fontSize: 60,
    fontWeight: 'bold',
  }
});

export default App;