import { getAvailableProfiles, getMatches } from "../services/profileService.js";

export function createProfileController(db) {
  return {
    getFeed(_request, response) {
      response.json(getAvailableProfiles(db));
    },
    getMatches(_request, response) {
      response.json(getMatches(db));
    }
  };
}
