import Keycloak from 'keycloak-js';

const keycloakConfig = {
  url: 'http://localhost:8080',
  realm: 'master',
  clientId: 'job-finder',
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;
