/** Switches for playing together on this side. The server has its own (pw_room_config), and either side can turn it off. */
export const ROOMS = {
  /** on the live site; on this computer it is always there with ?account= */ live: false,
  /** may devices connect to each other when the server allows it as well? The server's usual answer is no: everything goes through the school's server, and nobody learns another one's internet address. */ direct: true,
};
