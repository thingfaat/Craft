# 由检查脚本加载。先确认 Wrapper 的固定分发已存在，避免缺缓存时下载。
export npm_config_offline=true COREPACK_ENABLE_NETWORK=0
test -z "${MVNW_REPOURL:-}" || exit 1
wrapper="${MAVEN_USER_HOME:-$HOME/.m2}/wrapper/dists/apache-maven-3.9.10/e5402a93"
url=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.10/apache-maven-3.9.10-bin.zip
if ! test -x "$wrapper/bin/mvn" || ! grep -Fxq "distributionUrl=$url" backend/.mvn/wrapper/maven-wrapper.properties; then
  echo '离线 Wrapper 不可用，检查已批准的 3.9.10 缓存和地址'
  exit 1
fi
