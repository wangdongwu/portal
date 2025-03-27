import React, { Component } from 'react';
import { StyleSheet, Animated, Text } from 'react-native';
import LottieView from 'lottie-react-native';
import { observer } from 'mobx-react';
import { homeStore } from '../../model/HomeModel';

const styles = StyleSheet.create({
    view: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        bottom: 10,
    },
    textView: {
        position: 'absolute',
        height: 20,
        bottom: 67,
        alignSelf: 'center',
    },
    text: {
        position: 'absolute',
        width: '100%',
        color: '#2D3235',
        fontSize: 13,
        letterSpacing: 0.2,
        alignSelf: 'center',
        paddingLeft: 25
    }
});

@observer
export class WakeKnowPeopleToast extends Component {
    public state = {
        animation: new Animated.Value(0)
    };
    private readonly showText: string;

    public constructor() {
        super('WakeKnowPeopleToast');
        this.showText = homeStore.getWakeKnowPeopleText();
    }

    public componentDidMount(): void {
        Animated.timing(this.state.animation, {
            delay: 500,
            toValue: 2400,
            duration: 2400
        }).start();
    }

    public render(): React.ReactNode {
        let textWidth = this.state.animation.interpolate({
            inputRange: [0, 800, 1900, 2400],
            outputRange: [1, 150, 150, 1]
        });
        return (
            <>
                <LottieView
                    imageAssetsFolder={'images/'}
                    style={styles.view}
                    source={require('../../../lottie/wake-person.json')}
                    autoPlay={true}
                    loop={false}
                    onAnimationFinish={this.onAnimationFinish}
                />
                <Animated.View
                    style={{ ...styles.textView, width: textWidth }}>
                    <Text
                        style={styles.text}
                        numberOfLines={1}
                        ellipsizeMode={'clip'}>
                        {this.showText}
                    </Text>
                </Animated.View>
            </>
        );
    }

    private onAnimationFinish = (): void => {
        homeStore.hideWakeKnowPeopleToast();
    };
}