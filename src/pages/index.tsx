import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  Center,
  InputGroup,
  InputRightElement,
  IconButton,
  Link,
} from "@chakra-ui/react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { motion } from "framer-motion";
import { useRouter } from "next/router";

const MotionBox = motion(Box);


const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  useEffect(() => {
    const userSession = localStorage.getItem("isLoggedIn");
    if (userSession === "true") {
      //router.push("/Home");
    }
  }, [router]);

  const animatedBg = {
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%), 
      radial-gradient(ellipse at 70% 60%, #c3e060 0%, rgba(195, 224, 96, 0) 90%), 
      radial-gradient(ellipse at 30% 30%, #c3e060 0%, rgba(195, 224, 96, 0) 60%), 
      radial-gradient(ellipse at bottom left, #00a3cb 0%, rgba(0, 163, 203, 0) 70%), 
      linear-gradient(135deg, rgba(18, 46, 119, 0) 0%, rgba(18, 46, 119, 0) 75%, #122e77 100%), 
      linear-gradient(to right, #625793 0%, #d55d64 35%, #e49129 65%, #c0671c 100%)
    `,
    backgroundBlendMode: "lighten,saturation,screen,color,color-dodge,multiply",
  };
  // --- Glassmorphic Design System ---
  const GlassCardStyle = {
    bg: "rgba(255, 255, 255, 0.07)", // Slightly more opaque for NNG readability
    backdropFilter: "blur(20px) saturate(180%)",
    WebkitBackdropFilter: "blur(20px) saturate(180%)", // Safari Support
    border: "1px solid rgba(255, 255, 255, 0.15)",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
    borderRadius: "28px",
    position: "relative" as const,
    zIndex: 1,
  };

  const GlassInputStyle = {
    bg: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.45)",
    color: "white",
    height: "52px",
    _placeholder: { color: "whiteAlpha.400" },
    _hover: { bg: "rgba(255, 255, 255, 0.08)" },
    _focus: {
      bg: "rgba(255, 255, 255, 0.12)",
      borderColor: "whiteAlpha.400",
      boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.2)",
    },
    borderRadius: "14px",
    transition: "all 0.3s ease",
  };

  const handleLogin = async () => {
  setIsLoading(true);
  const formData = new URLSearchParams();
  formData.append("username", username);
  formData.append("password", password);

  try {
    const res = await fetch("http://localhost:8000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData,
    });
    if (!res.ok) throw new Error("Zły login lub hasło");
    const data = await res.json();
    localStorage.setItem("token", data.access_token);
    router.push("/Home");
  } catch (e) {
    alert("Zły login lub hasło");
  } finally {
    setIsLoading(false);
  }
};

  return (
    <Center
      h="100vh"
      w="100vw"
      overflow="hidden"
      position="relative"
      {...animatedBg}
    >
      <MotionBox
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        w="full"
        maxW="420px"
        zIndex={2}
        px={6}
      >
        <VStack spacing={8} align="stretch">
          <VStack spacing={1}>
            <Heading
              size="xl"
              color="white"
              fontWeight="300"
              letterSpacing="-0.5px"
            >
              Nutri
              <Text as="span" fontWeight="700">
                Track
              </Text>
            </Heading>
            <Text
              color="whiteAlpha.500"
              fontSize="xs"
              fontWeight="600"
              letterSpacing="3px"
            >
              INTELLIGENT DIET
            </Text>
          </VStack>

          <Box
            p={{ base: 8, md: 10 }}
            {...GlassCardStyle}
            backdropFilter={"brightness(80%)"}
          >
            <VStack spacing={5}>
              <FormControl>
                <FormLabel
                  color="whiteAlpha.800"
                  fontSize="10px"
                  fontWeight="800"
                  letterSpacing="1px"
                  ml={1}
                >
                  NICKNAME
                </FormLabel>
                <Input
                  type="email"
                  placeholder="nick"
                  {...GlassInputStyle}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}

                />
              </FormControl>

              <FormControl>
                <FormLabel
                  color="whiteAlpha.690"
                  fontSize="10px"
                  fontWeight="800"
                  letterSpacing="1px"
                  ml={1}
                >
                  PASSWORD
                </FormLabel>
                <InputGroup>
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    {...GlassInputStyle}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <InputRightElement h="52px">
                    <IconButton
                      variant="unstyled"
                      display="flex"
                      color="whiteAlpha.400"
                      _hover={{ color: "white" }}
                      aria-label="Toggle password"
                      icon={showPassword ? <FaEyeSlash /> : <FaEye />}
                      onClick={() => setShowPassword(!showPassword)}
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>
              <VStack width="100%">
                <Button
                  onClick={handleLogin}
                  type="submit"
                  bg="white"
                  color="gray.900"
                  w="full"
                  h="54px"
                  fontSize="sm"
                  fontWeight="800"
                  borderRadius="14px"
                  isLoading={isLoading}
                  _hover={{
                    transform: "translateY(-2px)",
                    boxShadow: "0 15px 30px rgba(255,255,255,0.1)",
                  }}
                  _active={{ transform: "scale(0.98)" }}
                >
                  AUTHENTICATE
                </Button>

                <Button
                  as={Link}
                  href="/register"
                  type="submit"
                  bg="transparent"
                  color="white"
                  w="full"
                  h="54px"
                  fontSize="sm"
                  fontWeight="800"
                  borderRadius="14px"
                  border="1px solid rgba(255, 255, 255, 0.45)"
                  isLoading={isLoading}
                  _hover={{
                    transform: "translateY(-2px)",
                    boxShadow: "0 15px 30px rgba(255,255,255,0.1)",
                  }}
                  _active={{ transform: "scale(0.98)" }}
                >
                  SIGN IN
                </Button>
              </VStack>
            </VStack>
          </Box>
        </VStack>
      </MotionBox>
    </Center>
  );
};

export default LoginPage;
