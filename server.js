const http = require("http");
const fs = require("fs");
const { json } = require("stream/consumers");
const PORT = 3000;

const server = http.createServer((req, res) => {
  // GET request: return all procurements
  if (req.url === "/kgl/procurement" && req.method === "GET") {
    fs.readFile("data.json", (err, data) => {
      if (err) {
        res.writeHead(500, {
          "content-type": "application/json",
        });
        return res.end(JSON.stringify({ message: err })); // 'Error reading file'
      } else {
        let procurements;
        try {
          procurements = JSON.parse(data);
        } catch (parseError) {
          res.writeHead(500, {
            "content-type": "application/json",
          });
          return res.end(JSON.stringify({ message: "Invalid JSON format." }));
        }

        if (procurements.length === 0) {
          res.writeHead(200, {
            "content-type": "application/json",
          });
          return res.end(
            JSON.stringify({ message: "No procurement data found." }),
          );
        }

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(procurements));
      }
    });
    // POST request: add new procurement
  } else if (req.url === "/kgl/procurement" && req.method === "POST") {
    let body = "";

    // Listen for data chunks from the client
    req.on("data", (chunch) => {
      body += chunch.toString();
    });

    // When all data has been received
    req.on("end", () => {
      let received;
      try {
        received = JSON.parse(body);
      } catch (parseError) {
        res.writeHead(400, { "content-type": "application/json" });
        return res.end(
          JSON.stringify({ message: "Invalid JSON format in request." }),
        );
      }

      //Read the current list from data.json
      fs.readFile("data.json", (err, data) => {
        if (err) {
          res.writeHead(500, {
            "content-type": "application/json",
          });
          return res.end(JSON.stringify({ message: err })); // 'Error reading file'
        } else {
          let existing;
          try {
            existing = JSON.parse(data);
          } catch (parseError) {
            res.writeHead(500, {
              "content-type": "application/json",
            });
            return res.end(JSON.stringify({ message: "Invalid JSON format." }));
          }

          existing.push(...received);
          // write back to data.json
          fs.writeFile(
            "data.json",
            JSON.stringify(existing, null, 2),
            (err) => {
              if (err) {
                res.writeHead(500, { "content-type": "applicaton/json" });
                return res.end(
                  JSON.stringify({ message: "Error saving data" }),
                );
              }

              res.writeHead(201, { "content-type": "application/json" });
              res.end(
                JSON.stringify({
                  message: "Procurement data added successfully",
                }),
              );
            },
          );
        }
      });
    });
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "Route not found",
        method: req.method,
        url: req.url,
      }),
    );
  }
});

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
