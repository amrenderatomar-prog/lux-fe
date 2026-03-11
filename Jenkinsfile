pipeline {
    agent any
    stages {
    	stage('Build & Deploy') {
            steps {
                sh """sudo -u ubuntu bash -c 'cd /home/antino/luxporter/Lux_FE_admin && bash deploy.sh'
                """
            }
        } 
        
    }
}
