import {DeviceEventEmitter, EmitterSubscription} from "react-native";

const EVENT_COLLIDE_RESUME = 'event_collide_resume';
const TAG = 'CollideManager';

export class CollideManager {

    public static readonly COLLIDE = 0;
    public static readonly COLLIDE_RESUME = 1;
    public resumeListener: EmitterSubscription;

    private inCollideState = false;  //是否在碰撞状态

    public constructor(){

        this.resumeListener = DeviceEventEmitter.addListener(EVENT_COLLIDE_RESUME, (events) => {
            this.collideResume();
        });
    }

    public release(){
        this.resumeListener.remove();
    }

    private collideResume() {
        console.log(TAG,'collideResume');
        this.inCollideState = false;
    }

    public onReceiveCollideEvent(data: any) {

        let state = parseInt(data.param_anti_collision_strip_status);

        console.log(TAG, ' inCollideState: ' + this.inCollideState);

        if(isNaN(state)){
            return;
        }

        if(!this.inCollideState){

            //在非碰撞状态
            if(state === CollideManager.COLLIDE){
                //ToastAndroid.show('触发碰撞',ToastAndroid.SHORT);
                this.inCollideState = true;
                global.collideModel && global.collideModel.showCollideView();
            }
        }else{
            console.log(TAG, 'in collide state now');
        }

    }


}
