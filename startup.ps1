$env:JAVA_HOME = "C:\Users\hp\Downloads\jdk-25_windows-x64_bin\jdk-25.0.2"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
echo "Starting Smart Timetable System..."
& "C:\Users\hp\Downloads\maven\apache-maven-3.9.14\bin\mvn.cmd" spring-boot:run
